package com.oms.dto.user;

import com.oms.entity.Role;
import com.oms.entity.User;

public record UserResponse(
        Long id,
        String username,
        String fullName,
        Role role
) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getUsername(), user.getFullName(), user.getRole());
    }
}
