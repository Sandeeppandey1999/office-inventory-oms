package com.oms.service;

import com.oms.dto.auth.ChangePasswordRequest;
import com.oms.dto.auth.LoginRequest;
import com.oms.dto.auth.LoginResponse;
import com.oms.entity.User;
import com.oms.repository.UserRepository;
import com.oms.security.JwtService;
import com.oms.security.SecurityUser;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public LoginResponse login(LoginRequest request) {
        var authToken = new UsernamePasswordAuthenticationToken(request.username(), request.password());
        var authentication = authenticationManager.authenticate(authToken);
        SecurityUser securityUser = (SecurityUser) authentication.getPrincipal();

        String token = jwtService.generateToken(securityUser);
        User user = securityUser.getUser();
        return new LoginResponse(token, user.getUsername(), user.getFullName(), user.getRole(), jwtService.getExpiration());
    }

    @Transactional
    public void changePassword(SecurityUser securityUser, ChangePasswordRequest request) {
        User user = userRepository.findById(securityUser.getId())
                .orElseThrow(() -> new BadCredentialsException("User no longer exists"));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadCredentialsException("Current password is incorrect");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }
}
