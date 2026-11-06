package com.banking.controller;

import com.banking.dto.response.AccountResponse;
import com.banking.dto.response.AppUserResponse;
import com.banking.entity.Account;
import com.banking.entity.AppUser;
import com.banking.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // Converts AppUser entity into AppUserResponse DTO.
    private AppUserResponse convertUserToResponse(AppUser user) {

        AppUserResponse response = new AppUserResponse();

        response.setId(user.getId());
        response.setFirstName(user.getFirstName());
        response.setMiddleName(user.getMiddleName());
        response.setLastName(user.getLastName());
        response.setGender(user.getGender());
        response.setBirthDate(user.getBirthDate());
        response.setEmail(user.getEmail());
        response.setAddress(user.getAddress());
        response.setEmploymentStatus(user.getEmploymentStatus());
        response.setRole(user.getRole());
        response.setActive(user.isActive());

        return response;
    }

    // Converts Account entity into AccountResponse DTO.
    private AccountResponse convertAccountToResponse(Account account) {

        AccountResponse response = new AccountResponse();

        response.setId(account.getId());
        response.setAccountNumber(account.getAccountNumber());
        response.setAccountType(account.getAccountType());
        response.setBalance(account.getBalance());
        response.setCreatedDate(account.getCreatedDate());
        response.setActive(account.isActive());

        return response;
    }

    // Retrieves all registered users.
    @GetMapping("/users")
    public ResponseEntity<List<AppUserResponse>> getAllUsers(@RequestParam Long adminId) {

        List<AppUser> users = adminService.getAllUsers(adminId);

        List<AppUserResponse> responses = users.stream().map(this::convertUserToResponse).toList();

        return ResponseEntity.ok(responses);
    }

    // Retrieves a particular user's details
    @GetMapping("/users/{userId}")
    public ResponseEntity<AppUserResponse> getUserById(@RequestParam Long adminId, @PathVariable Long userId) {

        AppUser user = adminService.getUserById(adminId, userId);

        AppUserResponse response = convertUserToResponse(user);

        return ResponseEntity.ok(response);
    }

    // Retrieves all accounts belonging to a particular user
    @GetMapping("/users/{userId}/accounts")
    public ResponseEntity<List<AccountResponse>> getUserAccounts(@RequestParam Long adminId, @PathVariable Long userId) {

        List<Account> accounts = adminService.getUserAccounts(adminId, userId);

        List<AccountResponse> responses = accounts.stream().map(this::convertAccountToResponse).toList();

        return ResponseEntity.ok(responses);
    }

    // Deactivates a user's account
    @PatchMapping("/accounts/{accountId}/deactivate")
    public ResponseEntity<AccountResponse> deactivateAccount(@RequestParam Long adminId, @PathVariable Long accountId) {

        Account account = adminService.deactivateAccount(adminId, accountId);

        AccountResponse response = convertAccountToResponse(account);

        return ResponseEntity.ok(response);
    }

    // Deletes a user after all their accounts have been deactivated.
    @DeleteMapping("/users/{userId}")
    public ResponseEntity<AppUserResponse> deleteUser(@RequestParam Long adminId, @PathVariable Long userId) {

        AppUser user = adminService.deleteUser(adminId, userId);

        AppUserResponse response = convertUserToResponse(user);

        return ResponseEntity.ok(response);
    }
}
