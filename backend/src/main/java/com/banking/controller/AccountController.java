package com.banking.controller;

import com.banking.dto.request.AccountRequest;
import com.banking.dto.response.AccountResponse;
import com.banking.service.AccountService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    // Creates an account for the authenticated user
    @PostMapping
    public ResponseEntity<AccountResponse> createAccount(
            Principal principal,
            @Valid @RequestBody AccountRequest request) {

        AccountResponse response = accountService.createAccountByUserEmail(principal.getName(), request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Retrieves accounts belonging to the authenticated user
    @GetMapping("/me")
    public ResponseEntity<List<AccountResponse>> getMyAccounts(
            Principal principal) {

        List<AccountResponse> accounts = accountService.getAccountsByUserEmail(principal.getName());

        return ResponseEntity.ok(accounts);
    }

    // Retrieves all accounts (ADMIN only)
    @GetMapping
    public ResponseEntity<List<AccountResponse>> getAllAccounts() {

        List<AccountResponse> accounts = accountService.getAllAccounts();

        return ResponseEntity.ok(accounts);
    }

    // Deactivate an account belonging to the authenticated user
    @PatchMapping("/{accountNumber}/deactivate")
    public ResponseEntity<AccountResponse> deactivateAccount(@PathVariable Integer accountNumber, Principal principal) {

        AccountResponse response = accountService.deactivateAccount(accountNumber, principal.getName());

        return ResponseEntity.ok(response);
    }

    // Activate an account belonging to the authenticated user
    @PatchMapping("/{accountNumber}/activate")
    public ResponseEntity<AccountResponse> activateAccount(@PathVariable Integer accountNumber, Principal principal) {

        AccountResponse response = accountService.activateAccount(accountNumber, principal.getName());

        return ResponseEntity.ok(response);
    }
}
