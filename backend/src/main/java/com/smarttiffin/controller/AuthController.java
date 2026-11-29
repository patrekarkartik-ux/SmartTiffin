package com.smarttiffin.controller;

import com.smarttiffin.entity.*;
import com.smarttiffin.repository.*;
import com.smarttiffin.security.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    public record RegisterRequest(@NotBlank String fullName, @Email @NotBlank String email,
                                  @NotBlank @Size(min=8) String password, String phone) {}
    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {}
    private final UserRepository users; private final CustomerRepository customers; private final PasswordEncoder encoder;
    private final AuthenticationManager authManager; private final JwtService jwt;
    public AuthController(UserRepository users, CustomerRepository customers, PasswordEncoder encoder,
            AuthenticationManager authManager, JwtService jwt) {
        this.users = users; this.customers = customers; this.encoder = encoder; this.authManager = authManager; this.jwt = jwt;
    }
    @Transactional @PostMapping("/register") public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        if (users.findByEmail(req.email().toLowerCase(Locale.ROOT)).isPresent()) throw new IllegalArgumentException("Email is already registered");
        User u = new User(req.fullName().trim(), req.email().toLowerCase(Locale.ROOT), encoder.encode(req.password()), Role.CUSTOMER);
        u = users.save(u); customers.save(new Customer(u, req.phone()));
        return ResponseEntity.status(HttpStatus.CREATED).body(authResponse(u));
    }
    @PostMapping("/login") public Map<String,Object> login(@Valid @RequestBody LoginRequest req) {
        authManager.authenticate(new UsernamePasswordAuthenticationToken(req.email().toLowerCase(Locale.ROOT), req.password()));
        User u = users.findByEmail(req.email().toLowerCase(Locale.ROOT)).orElseThrow(); return authResponse(u);
    }
    private Map<String,Object> authResponse(User u) {
        return Map.of("token", jwt.generateToken(u.email), "user", Map.of("id", u.id, "fullName", u.fullName, "email", u.email, "role", u.role.name()));
    }
}
