package com.oms.mapper;

import com.oms.dto.order.OrderItemResponse;
import com.oms.dto.order.OrderResponse;
import com.oms.entity.Order;
import org.springframework.stereotype.Component;

@Component
public class OrderMapper {

    public OrderResponse toResponse(Order order) {
        return new OrderResponse(
                order.getId(),
                order.getStatus(),
                order.getNeededByDate(),
                order.getCreatedAt(),
                order.getSubmittedAt(),
                order.getResolvedAt(),
                order.getCreator().getId(),
                order.getCreator().getUsername(),
                order.getCreator().getFullName(),
                order.getResolvedBy() != null ? order.getResolvedBy().getUsername() : null,
                order.getTransactionReference(),
                order.getResolutionNote(),
                order.getItems().stream()
                        .map(oi -> new OrderItemResponse(
                                oi.getItem().getId(),
                                oi.getItem().getName(),
                                oi.getItem().getUnit(),
                                oi.getQuantity()))
                        .toList()
        );
    }
}
