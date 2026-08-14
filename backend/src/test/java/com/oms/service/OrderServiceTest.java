package com.oms.service;

import com.oms.dto.order.CompleteOrderRequest;
import com.oms.dto.order.OrderResponse;
import com.oms.dto.order.RejectOrderRequest;
import com.oms.entity.*;
import com.oms.exception.ForbiddenOperationException;
import com.oms.exception.InvalidOrderStateException;
import com.oms.exception.ItemAlreadyReservedException;
import com.oms.mapper.OrderMapper;
import com.oms.repository.ItemRepository;
import com.oms.repository.OrderItemRepository;
import com.oms.repository.OrderRepository;
import com.oms.security.SecurityUser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;
    @Mock
    private OrderItemRepository orderItemRepository;
    @Mock
    private ItemRepository itemRepository;
    @Mock
    private OrderMapper orderMapper;

    private OrderService orderService;

    private User creator;
    private User otherCreator;
    private User purchaser;
    private SecurityUser creatorPrincipal;
    private SecurityUser purchaserPrincipal;
    private Item paperItem;

    @BeforeEach
    void setUp() {
        orderService = new OrderService(orderRepository, orderItemRepository, itemRepository, orderMapper);

        creator = new User();
        creator.setId(1L);
        creator.setUsername("creator1");
        creator.setRole(Role.CREATOR);
        creatorPrincipal = new SecurityUser(creator);

        otherCreator = new User();
        otherCreator.setId(2L);
        otherCreator.setUsername("creator2");
        otherCreator.setRole(Role.CREATOR);

        purchaser = new User();
        purchaser.setId(3L);
        purchaser.setUsername("purchaser1");
        purchaser.setRole(Role.PURCHASER);
        purchaserPrincipal = new SecurityUser(purchaser);

        paperItem = new Item();
        paperItem.setId(10L);
        paperItem.setName("A4 Paper Ream");
        paperItem.setUnit("unit");

        when(orderMapper.toResponse(any(Order.class))).thenReturn(mock(OrderResponse.class));
    }

    private Order draftOrderWithItem(User owner, Item item) {
        Order order = new Order();
        order.setId(100L);
        order.setCreator(owner);
        order.setStatus(OrderStatus.DRAFT);

        OrderItem orderItem = new OrderItem();
        orderItem.setOrder(order);
        orderItem.setItem(item);
        orderItem.setQuantity(2);
        order.getItems().add(orderItem);

        return order;
    }

    @Test
    void submit_succeedsWhenNoConflict() {
        Order order = draftOrderWithItem(creator, paperItem);
        when(orderRepository.findById(100L)).thenReturn(Optional.of(order));
        when(orderItemRepository.findConflictingSubmittedItems(anyList(), eq(100L))).thenReturn(List.of());
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        orderService.submit(creatorPrincipal, 100L);

        assertThat(order.getStatus()).isEqualTo(OrderStatus.SUBMITTED);
        assertThat(order.getSubmittedAt()).isNotNull();
        verify(itemRepository).lockForUpdate(List.of(10L));
    }

    @Test
    void submit_throwsWhenItemAlreadyReservedByAnotherSubmittedOrder() {
        Order order = draftOrderWithItem(creator, paperItem);
        when(orderRepository.findById(100L)).thenReturn(Optional.of(order));

        OrderItem conflictingItem = new OrderItem();
        conflictingItem.setItem(paperItem);
        when(orderItemRepository.findConflictingSubmittedItems(anyList(), eq(100L)))
                .thenReturn(List.of(conflictingItem));

        assertThatThrownBy(() -> orderService.submit(creatorPrincipal, 100L))
                .isInstanceOf(ItemAlreadyReservedException.class)
                .hasMessageContaining("A4 Paper Ream");

        assertThat(order.getStatus()).isEqualTo(OrderStatus.DRAFT);
        verify(orderRepository, never()).save(any());
    }

    @Test
    void submit_throwsForbiddenWhenNotOwner() {
        Order order = draftOrderWithItem(otherCreator, paperItem);
        when(orderRepository.findById(100L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.submit(creatorPrincipal, 100L))
                .isInstanceOf(ForbiddenOperationException.class);

        verifyNoInteractions(orderItemRepository);
    }

    @Test
    void submit_throwsInvalidStateWhenNotDraft() {
        Order order = draftOrderWithItem(creator, paperItem);
        order.setStatus(OrderStatus.SUBMITTED);
        when(orderRepository.findById(100L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.submit(creatorPrincipal, 100L))
                .isInstanceOf(InvalidOrderStateException.class);
    }

    @Test
    void submit_releasesItemForReuseOnceOrderIsNoLongerSubmitted() {
        // Simulates: order A held the item while SUBMITTED, then moved to COMPLETED/REJECTED,
        // so order B's conflict query (which only looks at SUBMITTED orders) now returns empty.
        Order orderB = draftOrderWithItem(creator, paperItem);
        orderB.setId(200L);
        when(orderRepository.findById(200L)).thenReturn(Optional.of(orderB));
        when(orderItemRepository.findConflictingSubmittedItems(anyList(), eq(200L))).thenReturn(List.of());
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        orderService.submit(creatorPrincipal, 200L);

        assertThat(orderB.getStatus()).isEqualTo(OrderStatus.SUBMITTED);
    }

    private Order submittedOrderWithItem(User owner, Item item) {
        Order order = draftOrderWithItem(owner, item);
        order.setStatus(OrderStatus.SUBMITTED);
        order.setSubmittedAt(java.time.Instant.now());
        return order;
    }

    @Test
    void complete_setsResolvedFieldsAndStatus() {
        Order order = submittedOrderWithItem(creator, paperItem);
        when(orderRepository.findById(100L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        orderService.complete(purchaserPrincipal, 100L, new CompleteOrderRequest("TXN-123", "done"));

        assertThat(order.getStatus()).isEqualTo(OrderStatus.COMPLETED);
        assertThat(order.getResolvedAt()).isNotNull();
        assertThat(order.getResolvedBy()).isEqualTo(purchaser);
        assertThat(order.getTransactionReference()).isEqualTo("TXN-123");
    }

    @Test
    void complete_throwsWhenOrderNotSubmitted() {
        Order order = draftOrderWithItem(creator, paperItem);
        when(orderRepository.findById(100L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.complete(purchaserPrincipal, 100L, new CompleteOrderRequest("TXN-1", null)))
                .isInstanceOf(InvalidOrderStateException.class);

        verify(orderRepository, never()).save(any());
    }

    @Test
    void reject_setsResolvedFieldsAndStatus() {
        Order order = submittedOrderWithItem(creator, paperItem);
        when(orderRepository.findById(100L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        orderService.reject(purchaserPrincipal, 100L, new RejectOrderRequest("out of budget"));

        assertThat(order.getStatus()).isEqualTo(OrderStatus.REJECTED);
        assertThat(order.getResolvedAt()).isNotNull();
        assertThat(order.getResolvedBy()).isEqualTo(purchaser);
        assertThat(order.getResolutionNote()).isEqualTo("out of budget");
    }

    @Test
    void reject_throwsWhenAlreadyResolved() {
        Order order = submittedOrderWithItem(creator, paperItem);
        order.setStatus(OrderStatus.COMPLETED);
        when(orderRepository.findById(100L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.reject(purchaserPrincipal, 100L, new RejectOrderRequest("late")))
                .isInstanceOf(InvalidOrderStateException.class);

        verify(orderRepository, never()).save(any());
    }
}
