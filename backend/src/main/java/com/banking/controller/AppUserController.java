package com.banking.controller;

import com.banking.dto.request.ChangePasswordRequest;
import com.banking.dto.request.RegisterRequest;
import com.banking.dto.request.UpdateUserRequest;
import com.banking.dto.response.AppUserResponse;
import com.banking.dto.response.ProfileResponse;
import com.banking.dto.response.AdminCustomerDetailsResponse;
import com.banking.service.AppUserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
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

    // Retrieves all soft-deleted users
    @GetMapping("/deleted")
    public ResponseEntity<List<AppUserResponse>> getDeletedUsers() {

        List<AppUserResponse> users = appUserService.getDeletedUsers();

        return ResponseEntity.ok(users);
    }

    // Retrieves a specific user using their ID
    @GetMapping("/{id}")
    public ResponseEntity<AppUserResponse> getUserById(@PathVariable Long id) {

        AppUserResponse response = appUserService.getUserById(id);

        return ResponseEntity.ok(response);
    }

    // Retrieves complete customer details - ADMIN access only
    @GetMapping("/{id}/details")
    public ResponseEntity<AdminCustomerDetailsResponse> getCustomerDetails(@PathVariable Long id) {

        AdminCustomerDetailsResponse response = appUserService.getCustomerDetailsForAdmin(id);

        return ResponseEntity.ok(response);
    }

    // Retrieves a user using their identity number
    @GetMapping("/identity/{idNumber}")
    public ResponseEntity<AppUserResponse> getUserByIdNumber(@PathVariable String idNumber) {

        AppUserResponse response = appUserService.getUserByIdNumber(idNumber);

        return ResponseEntity.ok(response);
    }

    // Retrieves the currently authenticated user's profile
    @GetMapping("/me")
    public ResponseEntity<ProfileResponse> getCurrentUser(Principal principal) {

        ProfileResponse response = appUserService.getCurrentUser(principal.getName());

        return ResponseEntity.ok(response);
    }

    // Update the currently authenticated user's profile
    @PutMapping("/me")
    public ResponseEntity<ProfileResponse> updateCurrentUser(Principal principal, @Valid @RequestBody UpdateUserRequest request) {

        ProfileResponse response = appUserService.updateUser(principal.getName(), request);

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

    // Soft-deletes a user account
    @PatchMapping("/{id}/soft-delete")
    public ResponseEntity<AppUserResponse> softDeleteUser(@PathVariable Long id) {

        AppUserResponse response = appUserService.softDeleteUser(id);

        return ResponseEntity.ok(response);
    }

    // Restores a soft-deleted user account
    @PatchMapping("/{id}/restore")
    public ResponseEntity<AppUserResponse> restoreUser(@PathVariable Long id) {

        AppUserResponse response = appUserService.restoreUser(id);

        return ResponseEntity.ok(response);
    }

    // Changes the currently authenticated user's password
    @PatchMapping("/me/change-password")
    public ResponseEntity<Void> changePassword(Principal principal, @Valid @RequestBody ChangePasswordRequest request) {

        appUserService.changePassword(principal.getName(), request);

        return ResponseEntity.noContent().build();
    }
}
