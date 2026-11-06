package com.banking.controller;

import com.banking.dto.request.AccountRequest;
import com.banking.dto.response.AccountResponse;
import com.banking.service.AccountService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    // Creates a new account
    @PostMapping
    public ResponseEntity<AccountResponse> createAccount(@RequestParam Long userId, @Valid @RequestBody AccountRequest request) {

        AccountResponse response = accountService.createAccount(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Retrieves an account using its account number
    @GetMapping("/{accountNumber}")
    public ResponseEntity<AccountResponse> getAccountByAccountNumber(@PathVariable Integer accountNumber) {

        AccountResponse response = accountService.getAccountByAccountNumber(accountNumber);

        return ResponseEntity.ok(response);
    }

    // Retrieves all accounts belonging to a particular user
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<AccountResponse>> getAccountByUserId(@PathVariable Long userId) {

        List<AccountResponse> accounts = accountService.getAccountsByUserId(userId);

        return ResponseEntity.ok(accounts);
    }

    // Retrieves all accounts
    @GetMapping
    public ResponseEntity<List<AccountResponse>> getAllAccounts() {

        List<AccountResponse> accounts = accountService.getAllAccounts();

        return ResponseEntity.ok(accounts);
    }
}
