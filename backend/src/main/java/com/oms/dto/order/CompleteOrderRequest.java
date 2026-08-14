package com.oms.dto.order;

import jakarta.validation.constraints.NotBlank;

public record CompleteOrderRequest(
        @NotBlank String transactionReference,
        String note
) {
}
