package com.banking.controller;

import com.banking.dto.response.TransactionConfirmationResponse;
import com.banking.service.TransactionConfirmationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/transaction-confirmations")
public class TransactionConfirmationController {

    private final TransactionConfirmationService transactionConfirmationService;

    public TransactionConfirmationController(TransactionConfirmationService transactionConfirmationService) {

        this.transactionConfirmationService = transactionConfirmationService;
    }

    // Confirms a pending transaction
    @PatchMapping("/{transactionId}/confirm")
    public ResponseEntity<TransactionConfirmationResponse> confirmTransaction(@PathVariable Long transactionId, Principal principal) {

        TransactionConfirmationResponse response = transactionConfirmationService.confirmTransaction(transactionId, principal.getName());

        return ResponseEntity.ok(response);
    }

    // Rejects a pending transaction
    @PatchMapping("/{transactionId}/reject")
    public ResponseEntity<TransactionConfirmationResponse> rejectTransaction(@PathVariable Long transactionId, Principal principal) {

        TransactionConfirmationResponse response = transactionConfirmationService.rejectTransaction(transactionId, principal.getName());

        return ResponseEntity.ok(response);
    }
}
