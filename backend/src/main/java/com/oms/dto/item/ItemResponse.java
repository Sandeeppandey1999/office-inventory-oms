package com.oms.dto.item;

import com.oms.entity.Item;

public record ItemResponse(
        Long id,
        String name,
        String unit
) {
    public static ItemResponse from(Item item) {
        return new ItemResponse(item.getId(), item.getName(), item.getUnit());
    }
}
