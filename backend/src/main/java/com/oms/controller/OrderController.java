package com.oms.controller;

import com.oms.dto.order.CompleteOrderRequest;
import com.oms.dto.order.OrderRequest;
import com.oms.dto.order.OrderResponse;
import com.oms.dto.order.RejectOrderRequest;
import com.oms.entity.OrderStatus;
import com.oms.security.SecurityUser;
import com.oms.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @GetMapping
    public List<OrderResponse> list(@AuthenticationPrincipal SecurityUser user,
                                     @RequestParam(required = false) OrderStatus status) {
        return orderService.list(user, status);
    }

    @GetMapping("/{id}")
    public OrderResponse getById(@AuthenticationPrincipal SecurityUser user, @PathVariable Long id) {
        return orderService.getById(user, id);
    }

    @PostMapping
    @PreAuthorize("hasRole('CREATOR')")
    public ResponseEntity<OrderResponse> create(@AuthenticationPrincipal SecurityUser user,
                                                 @Valid @RequestBody OrderRequest request) {
        return ResponseEntity.ok(orderService.createDraft(user, request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('CREATOR')")
    public OrderResponse update(@AuthenticationPrincipal SecurityUser user,
                                 @PathVariable Long id,
                                 @Valid @RequestBody OrderRequest request) {
        return orderService.updateDraft(user, id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('CREATOR')")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal SecurityUser user, @PathVariable Long id) {
        orderService.deleteDraft(user, id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/submit")
    @PreAuthorize("hasRole('CREATOR')")
    public OrderResponse submit(@AuthenticationPrincipal SecurityUser user, @PathVariable Long id) {
        return orderService.submit(user, id);
    }

    @PostMapping("/{id}/complete")
    @PreAuthorize("hasRole('PURCHASER')")
    public OrderResponse complete(@AuthenticationPrincipal SecurityUser user,
                                   @PathVariable Long id,
                                   @Valid @RequestBody CompleteOrderRequest request) {
        return orderService.complete(user, id, request);
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize("hasRole('PURCHASER')")
    public OrderResponse reject(@AuthenticationPrincipal SecurityUser user,
                                 @PathVariable Long id,
                                 @Valid @RequestBody RejectOrderRequest request) {
        return orderService.reject(user, id, request);
    }
}
