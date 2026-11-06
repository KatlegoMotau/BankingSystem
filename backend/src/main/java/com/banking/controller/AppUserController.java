package com.banking.controller;

import com.banking.dto.request.ChangePasswordRequest;
import com.banking.dto.request.RegisterRequest;
import com.banking.dto.request.UpdateUserRequest;
import com.banking.dto.response.AppUserResponse;
import com.banking.service.AppUserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class AppUserController {

    private final AppUserService appUserService;

    public AppUserController(AppUserService appUserService) {
        this.appUserService = appUserService;
    }

    // Registers a new user
    @PostMapping("/register")
    public ResponseEntity<AppUserResponse> registerUser(@Valid @RequestBody RegisterRequest request) {

        AppUserResponse response = appUserService.registerUser(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Retrieves all application users
    @GetMapping
    public ResponseEntity<List<AppUserResponse>> getAllUsers() {

        List<AppUserResponse> users = appUserService.getAllUsers();

        return ResponseEntity.ok(users);
    }

    // Retrieves a specific user using their ID
    @GetMapping("/{id}")
    public ResponseEntity<AppUserResponse> getUserById(@PathVariable Long id) {

        AppUserResponse response = appUserService.getUserById(id);

        return ResponseEntity.ok(response);
    }

    // Retrieves a user using their identity number
    @GetMapping("/identity/{idNumber}")
    public ResponseEntity<AppUserResponse> getUserByIdNumber(@PathVariable String idNumber) {

        AppUserResponse response = appUserService.getUserByIdNumber(idNumber);

        return ResponseEntity.ok(response);
    }

    // Updating an existing user's profile
    @PutMapping("/update/{id}")
    public ResponseEntity<AppUserResponse> updateUser(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest request) {

        AppUserResponse response = appUserService.updateUser(id, request);

        return ResponseEntity.ok(response);
    }

    // Deactivates a user account
    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<AppUserResponse> deactivateUser(@PathVariable Long id) {

        AppUserResponse response = appUserService.deactivateUser(id);

        return ResponseEntity.ok(response);
    }

    // Activates a user account
    @PatchMapping("/{id}/activate")
    public ResponseEntity<AppUserResponse> activateUser(@PathVariable Long id) {

        AppUserResponse response = appUserService.activateUser(id);

        return ResponseEntity.ok(response);
    }

    // Changes a user's password
    @PatchMapping("/{id}/change-password")
    public ResponseEntity<Void> changePassword(@PathVariable Long id, @Valid @RequestBody ChangePasswordRequest request) {

        // Validates the new password and hashes it before saving
        appUserService.changePassword(id, request);

        return ResponseEntity.noContent().build();
    }
}
