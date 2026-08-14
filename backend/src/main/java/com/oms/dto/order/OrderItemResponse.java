package com.oms.dto.order;

public record OrderItemResponse(
        Long itemId,
        String itemName,
        String unit,
        Integer quantity
) {
}
