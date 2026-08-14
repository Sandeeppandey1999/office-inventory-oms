package com.oms.dto.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public record OrderRequest(
        @NotNull LocalDate neededByDate,
        @NotEmpty @Valid List<OrderItemRequest> items
) {
}
