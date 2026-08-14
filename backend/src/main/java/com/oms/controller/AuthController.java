package com.oms.controller;

import com.oms.dto.auth.ChangePasswordRequest;
import com.oms.dto.auth.LoginRequest;
import com.oms.dto.auth.LoginResponse;
import com.oms.security.SecurityUser;
import com.oms.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/change-password")
    public ResponseEntity<Void> changePassword(@AuthenticationPrincipal SecurityUser securityUser,
                                                @Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(securityUser, request);
        return ResponseEntity.noContent().build();
    }
}
