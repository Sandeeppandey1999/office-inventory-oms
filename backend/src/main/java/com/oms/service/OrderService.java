package com.oms.service;

import com.oms.dto.order.CompleteOrderRequest;
import com.oms.dto.order.OrderItemRequest;
import com.oms.dto.order.OrderRequest;
import com.oms.dto.order.OrderResponse;
import com.oms.dto.order.RejectOrderRequest;
import com.oms.entity.*;
import com.oms.exception.ForbiddenOperationException;
import com.oms.exception.InvalidOrderStateException;
import com.oms.exception.ItemAlreadyReservedException;
import com.oms.exception.ResourceNotFoundException;
import com.oms.mapper.OrderMapper;
import com.oms.repository.ItemRepository;
import com.oms.repository.OrderItemRepository;
import com.oms.repository.OrderRepository;
import com.oms.security.SecurityUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ItemRepository itemRepository;
    private final OrderMapper orderMapper;

    @Transactional(readOnly = true)
    public List<OrderResponse> list(SecurityUser user, OrderStatus statusFilter) {
        User u = user.getUser();
        List<Order> orders;

        if (u.getRole() == Role.CREATOR) {
            orders = statusFilter != null
                    ? orderRepository.findByCreatorAndStatusOrderByCreatedAtDesc(u, statusFilter)
                    : orderRepository.findByCreatorOrderByCreatedAtDesc(u);
        } else {
            if (statusFilter == null) {
                orders = new ArrayList<>(orderRepository.findByStatusOrderByCreatedAtAsc(OrderStatus.SUBMITTED));
                orders.addAll(orderRepository.findByResolvedByOrderByResolvedAtDesc(u));
            } else if (statusFilter == OrderStatus.SUBMITTED) {
                orders = orderRepository.findByStatusOrderByCreatedAtAsc(OrderStatus.SUBMITTED);
            } else if (statusFilter == OrderStatus.DRAFT) {
                orders = List.of();
            } else {
                orders = orderRepository.findByResolvedByAndStatusOrderByResolvedAtDesc(u, statusFilter);
            }
        }

        return orders.stream().map(orderMapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getById(SecurityUser user, Long orderId) {
        Order order = findOrderOrThrow(orderId);
        assertCanView(user, order);
        return orderMapper.toResponse(order);
    }

    @Transactional
    public OrderResponse createDraft(SecurityUser user, OrderRequest request) {
        Order order = new Order();
        order.setCreator(user.getUser());
        order.setStatus(OrderStatus.DRAFT);
        order.setNeededByDate(request.neededByDate());
        applyItems(order, request.items());
        return orderMapper.toResponse(orderRepository.save(order));
    }

    @Transactional
    public OrderResponse updateDraft(SecurityUser user, Long orderId, OrderRequest request) {
        Order order = findOrderOrThrow(orderId);
        assertOwnerDraft(user, order);

        order.setNeededByDate(request.neededByDate());

        // Flush the removal of existing line items before inserting the replacement set,
        // otherwise Hibernate can attempt the new inserts before the old rows are deleted
        // and trip the (order_id, item_id) unique constraint for items kept across the edit.
        order.getItems().clear();
        orderRepository.saveAndFlush(order);

        applyItems(order, request.items());
        return orderMapper.toResponse(orderRepository.save(order));
    }

    @Transactional
    public void deleteDraft(SecurityUser user, Long orderId) {
        Order order = findOrderOrThrow(orderId);
        assertOwnerDraft(user, order);
        orderRepository.delete(order);
    }

    @Transactional
    public OrderResponse submit(SecurityUser user, Long orderId) {
        Order order = findOrderOrThrow(orderId);
        assertOwnerDraft(user, order);

        List<Long> itemIds = order.getItems().stream()
                .map(oi -> oi.getItem().getId())
                .sorted()
                .toList();

        if (!itemIds.isEmpty()) {
            // Lock candidate items in a stable order so two concurrent submits can't
            // both pass the conflict check for the same item.
            itemRepository.lockForUpdate(itemIds);

            List<OrderItem> conflicts = orderItemRepository.findConflictingSubmittedItems(itemIds, order.getId());
            if (!conflicts.isEmpty()) {
                List<String> names = conflicts.stream()
                        .map(oi -> oi.getItem().getName())
                        .distinct()
                        .toList();
                throw new ItemAlreadyReservedException(names);
            }
        }

        order.setStatus(OrderStatus.SUBMITTED);
        order.setSubmittedAt(Instant.now());
        return orderMapper.toResponse(orderRepository.save(order));
    }

    @Transactional
    public OrderResponse complete(SecurityUser user, Long orderId, CompleteOrderRequest request) {
        Order order = findOrderOrThrow(orderId);
        assertSubmitted(order);

        order.setStatus(OrderStatus.COMPLETED);
        order.setResolvedAt(Instant.now());
        order.setResolvedBy(user.getUser());
        order.setTransactionReference(request.transactionReference());
        order.setResolutionNote(request.note());
        return orderMapper.toResponse(orderRepository.save(order));
    }

    @Transactional
    public OrderResponse reject(SecurityUser user, Long orderId, RejectOrderRequest request) {
        Order order = findOrderOrThrow(orderId);
        assertSubmitted(order);

        order.setStatus(OrderStatus.REJECTED);
        order.setResolvedAt(Instant.now());
        order.setResolvedBy(user.getUser());
        order.setResolutionNote(request.note());
        return orderMapper.toResponse(orderRepository.save(order));
    }

    private void assertSubmitted(Order order) {
        if (order.getStatus() != OrderStatus.SUBMITTED) {
            throw new InvalidOrderStateException("Order can only be actioned while in SUBMITTED status");
        }
    }

    private void applyItems(Order order, List<OrderItemRequest> itemRequests) {
        Set<Long> seen = new HashSet<>();
        for (OrderItemRequest ir : itemRequests) {
            if (!seen.add(ir.itemId())) {
                throw new IllegalArgumentException("Duplicate item in order request: " + ir.itemId());
            }
        }

        for (OrderItemRequest ir : itemRequests) {
            Item item = itemRepository.findById(ir.itemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Item not found: " + ir.itemId()));
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setItem(item);
            orderItem.setQuantity(ir.quantity());
            order.getItems().add(orderItem);
        }
    }

    private Order findOrderOrThrow(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id));
    }

    private void assertOwnerDraft(SecurityUser user, Order order) {
        if (!order.getCreator().getId().equals(user.getId())) {
            throw new ForbiddenOperationException("You can only modify your own orders");
        }
        if (order.getStatus() != OrderStatus.DRAFT) {
            throw new InvalidOrderStateException("Order can only be modified while in DRAFT status");
        }
    }

    private void assertCanView(SecurityUser user, Order order) {
        boolean isOwner = order.getCreator().getId().equals(user.getId());
        if (isOwner) {
            return;
        }
        if (user.getUser().getRole() == Role.PURCHASER && order.getStatus() != OrderStatus.DRAFT) {
            return;
        }
        throw new ForbiddenOperationException("You do not have access to this order");
    }
}
