package com.oms.dto.order;

import com.oms.entity.OrderStatus;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record OrderResponse(
        Long id,
        OrderStatus status,
        LocalDate neededByDate,
        Instant createdAt,
        Instant submittedAt,
        Instant resolvedAt,
        Long creatorId,
        String creatorUsername,
        String creatorFullName,
        String resolvedByUsername,
        String transactionReference,
        String resolutionNote,
        List<OrderItemResponse> items
) {
}
