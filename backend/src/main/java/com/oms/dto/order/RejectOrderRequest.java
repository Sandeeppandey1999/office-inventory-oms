package com.oms.dto.order;

import jakarta.validation.constraints.NotBlank;

public record RejectOrderRequest(
        @NotBlank String note
) {
}
