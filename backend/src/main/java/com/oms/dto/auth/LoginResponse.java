package com.oms.dto.auth;

import com.oms.entity.Role;

import java.time.Instant;

public record LoginResponse(
        String token,
        String username,
        String fullName,
        Role role,
        Instant expiresAt
) {
}
