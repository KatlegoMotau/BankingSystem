package com.banking.controller;

import com.banking.dto.request.TransferRequest;
import com.banking.dto.response.TransactionResponse;
import com.banking.entity.Transaction;
import com.banking.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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
        response.setSourceAccountNumber(transaction.getSourceAccount().getAccountNumber());
        response.setDestinationAccountNumber(transaction.getDestinationAccount().getAccountNumber());

        return response;
    }

    // Creates a transfer request between two accounts
    @PostMapping("/transfer")
    public ResponseEntity<TransactionResponse> transferFunds(@RequestParam Long userId, @Valid @RequestBody TransferRequest request) {

        Transaction transaction = transactionService.transferFunds(userId, request.getSourceAccountNumber(), request.getDestinationAccountNumber(), request.getAmount());

        TransactionResponse response = convertToResponse(transaction);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Retrieves a transaction using its database ID
    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponse> getTransactionById(@PathVariable Long id) {

        Transaction transaction = transactionService.getTransactionById(id);

        TransactionResponse response = convertToResponse(transaction);

        return ResponseEntity.ok(response);
    }

    // Retrieves a transaction using its unique reference number
    @GetMapping("/reference/{referenceNumber}")
    public ResponseEntity<TransactionResponse> getTransactionByReferenceNumber(@PathVariable String referenceNumber) {

        Transaction transaction = transactionService.getTransactionByReference(referenceNumber);

        TransactionResponse response = convertToResponse(transaction);

        return ResponseEntity.ok(response);
    }

    // Retrieves all transactions involving a particular account
    @GetMapping("/account/{accountNumber}")
    public ResponseEntity<List<TransactionResponse>> getTransactionsByAccountNumber(@PathVariable Integer accountNumber) {

        List<Transaction> transactions = transactionService.getTransactionsByAccount(accountNumber);

        List<TransactionResponse> responses = transactions.stream().map(this::convertToResponse).toList();

        return ResponseEntity.ok(responses);
    }

    // Retrieves all transactions
    @GetMapping
    public ResponseEntity<List<TransactionResponse>> getAllTransactions() {

        List<Transaction> transactions = transactionService.getAllTransactions();

        List<TransactionResponse> responses = transactions.stream().map(this::convertToResponse).toList();

        return ResponseEntity.ok(responses);
    }
}
