package com.banking.controller;

import com.banking.dto.request.DepositRequest;
import com.banking.dto.request.TransferRequest;
import com.banking.dto.response.TransactionResponse;
import com.banking.entity.Transaction;
import com.banking.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    // Converts a Transaction entity into a TransactionResponse DTO
    private TransactionResponse convertToResponse(Transaction transaction) {

        TransactionResponse response = new TransactionResponse();

        response.setId(transaction.getId());
        response.setReferenceNumber(transaction.getReferenceNumber());
        response.setTransactionType(transaction.getTransactionType());
        response.setAmount(transaction.getAmount());
        response.setStatus(transaction.getStatus());
        response.setDescription(transaction.getDescription());
        response.setCreatedDate(transaction.getCreatedDate());

        if(transaction.getSourceAccount() != null)
        {
            response.setSourceAccountNumber(transaction.getSourceAccount().getAccountNumber());
        }

        if(transaction.getDestinationAccount() != null)
        {
            response.setDestinationAccountNumber(transaction.getDestinationAccount().getAccountNumber());
        }

        return response;
    }

    // Creates a deposit into an account belonging to the authenticated user
    @PostMapping("/deposit")
    public ResponseEntity<TransactionResponse> depositFunds(Principal principal, @Valid @RequestBody DepositRequest request) {

        Transaction transaction = transactionService.depositFunds(
                principal.getName(),
                request.getAccountNumber(),
                request.getAmount(),
                request.getDescription());

        TransactionResponse response = convertToResponse(transaction);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Creates a transfer request between two accounts
    @PostMapping("/transfer")
    public ResponseEntity<TransactionResponse> transferFunds(Principal principal, @Valid @RequestBody TransferRequest request) {

        Transaction transaction = transactionService.transferFunds(
                principal.getName(),
                request.getSourceAccountNumber(),
                request.getDestinationAccountNumber(),
                request.getAmount(),
                request.getDescription());

        TransactionResponse response = convertToResponse(transaction);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Retrieves a transaction by ID belonging to the authenticated user
    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponse> getTransactionById(Principal principal, @PathVariable Long id) {

        Transaction transaction = transactionService.getTransactionById(principal.getName(), id);

        return ResponseEntity.ok(convertToResponse(transaction));
    }

    // Retrieves a transaction using its reference number
    @GetMapping("/reference/{referenceNumber}")
    public ResponseEntity<TransactionResponse> getTransactionByReferenceNumber(Principal principal, @PathVariable String referenceNumber) {

        Transaction transaction = transactionService.getTransactionByReference(principal.getName(), referenceNumber);

        return ResponseEntity.ok(convertToResponse(transaction));
    }

    // Retrieves transactions involving the authenticated user's account
    @GetMapping("/account/{accountNumber}")
    public ResponseEntity<List<TransactionResponse>> getTransactionsByAccountNumber(Principal principal, @PathVariable Integer accountNumber) {

        List<TransactionResponse> responses = transactionService.getTransactionsByAccount(
                        principal.getName(), accountNumber
                )
                .stream()
                .map(this::convertToResponse)
                .toList();

        return ResponseEntity.ok(responses);
    }

    // Retrieves all transactions - ADMIN only
    @GetMapping
    public ResponseEntity<List<TransactionResponse>> getAllTransactions() {

        List<TransactionResponse> responses = transactionService.getAllTransactions()
                .stream()
                .map(this::convertToResponse)
                .toList();

        return ResponseEntity.ok(responses);
    }
}
