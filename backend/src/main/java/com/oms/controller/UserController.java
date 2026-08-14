package com.oms.controller;

import com.oms.dto.user.UserResponse;
import com.oms.security.SecurityUser;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal SecurityUser securityUser) {
        return UserResponse.from(securityUser.getUser());
    }
}
