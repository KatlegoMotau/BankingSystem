package com.banking.service;

import com.banking.dto.request.LoginRequest;
import com.banking.dto.response.LoginResponse;
import com.banking.entity.AppUser;
import com.banking.repository.AppUserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(AppUserRepository appUserRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {

        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // Authenticate a user and generate a JWT.
    public LoginResponse login(LoginRequest request) {

        // Find the user using their email address.
        AppUser appUser = appUserRepository.findByEmail(request.getEmail()).orElseThrow(() ->
                        new IllegalArgumentException("Invalid email or password"));

        // Reject deleted or inactive accounts.
        if(appUser.isDeleted() || !appUser.isActive())
        {
            throw new IllegalArgumentException("Invalid email or password");
        }

        // Compare the submitted password with the stored hash.
        boolean passwordMatches = passwordEncoder.matches(request.getPassword(), appUser.getPasswordHash());

        if(!passwordMatches)
        {
            throw new IllegalArgumentException("Invalid email or password");
        }

        // Generate a JWT after successful authentication.
        String token = jwtService.generateToken(appUser.getEmail());

        // Return the token and safe user information.
        return new LoginResponse(
                token,
                appUser.getId(),
                appUser.getEmail(),
                appUser.getRole().name()
        );
    }
}
