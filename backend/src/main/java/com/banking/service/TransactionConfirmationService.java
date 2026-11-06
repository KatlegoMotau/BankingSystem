package com.banking.service;

import com.banking.dto.response.TransactionConfirmationResponse;
import com.banking.entity.Account;
import com.banking.entity.Transaction;
import com.banking.entity.TransactionConfirmation;
import com.banking.enums.TransactionStatus;
import com.banking.exception.ResourceNotFoundException;
import com.banking.repository.AccountRepository;
import com.banking.repository.TransactionConfirmationRepository;
import com.banking.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class TransactionConfirmationService {

    private final TransactionConfirmationRepository confirmationRepository;
    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;

    public TransactionConfirmationService(TransactionConfirmationRepository confirmationRepository, TransactionRepository transactionRepository, AccountRepository accountRepository) {
        this.confirmationRepository = confirmationRepository;
        this.transactionRepository = transactionRepository;
        this.accountRepository = accountRepository;
    }

    // Convert TransactionConfirmation entity into response DTO
    private TransactionConfirmationResponse convertToResponse(TransactionConfirmation confirmation) {

        TransactionConfirmationResponse response = new TransactionConfirmationResponse();

        response.setId(confirmation.getId());
        response.setConfirmationReference(confirmation.getConfirmationReference());
        response.setConfirmationStatus(confirmation.getConfirmationStatus());
        response.setTransactionType(confirmation.getTransactionType());
        response.setConfirmationDate(confirmation.getConfirmationDate());
        response.setTransactionId(confirmation.getTransaction().getId());
        response.setTransactionReference(confirmation.getTransaction().getReferenceNumber());

        return response;
    }

    // Confirm a pending transaction
    @Transactional
    public TransactionConfirmationResponse confirmTransaction(Long transactionId, Long userId) {

        // Find the transaction
        Transaction transaction = transactionRepository.findById(transactionId).orElseThrow(() ->
                new ResourceNotFoundException("Transaction not found"));

        // Find the confirmation record
        TransactionConfirmation confirmation = confirmationRepository.findByTransaction_Id(transactionId).orElseThrow(() ->
                new ResourceNotFoundException("Confirmation record not found"));

        // Get the source and destination accounts
        Account sourceAccount = transaction.getSourceAccount();
        Account destinationAccount = transaction.getDestinationAccount();

        // Check whether the user owns the source account
        if(!sourceAccount.getAppUser().getId().equals(userId))
        {
            throw new IllegalArgumentException("You are not authorised to confirm this transaction");
        }

        // Check whether the transaction is pending
        if(transaction.getStatus() != TransactionStatus.PENDING)
        {
            throw new IllegalArgumentException("This transaction is no longer pending");
        }

        // Check whether the confirmation is pending
        if (confirmation.getConfirmationStatus() != TransactionConfirmation.ConfirmationStatus.PENDING)
        {
            throw new IllegalArgumentException("This confirmation has already been processed");
        }

        // Check whether both accounts are active
        if(!sourceAccount.isActive() || !destinationAccount.isActive())
        {
            throw new IllegalArgumentException("Both accounts must be active");
        }

        // Check whether the source account has sufficient funds
        if(sourceAccount.getBalance().compareTo(transaction.getAmount()) < 0)
        {
            throw new IllegalArgumentException("Insufficient funds");
        }

        // Deduct the amount from the source account
        sourceAccount.setBalance(sourceAccount.getBalance().subtract(transaction.getAmount()));

        // Add the amount to the destination account
        destinationAccount.setBalance(destinationAccount.getBalance().add(transaction.getAmount()));

        // Save updated account balances
        accountRepository.save(sourceAccount);
        accountRepository.save(destinationAccount);

        // Update transaction status
        transaction.setStatus(TransactionStatus.COMPLETED);
        transactionRepository.save(transaction);

        // Update confirmation details
        confirmation.setConfirmationStatus(TransactionConfirmation.ConfirmationStatus.CONFIRMED);

        confirmation.setConfirmedBy(sourceAccount.getAppUser());
        confirmation.setConfirmationDate(LocalDateTime.now());

        TransactionConfirmation savedConfirmation = confirmationRepository.save(confirmation);

        return convertToResponse(savedConfirmation);
    }

    // Reject a pending transaction
    @Transactional
    public TransactionConfirmationResponse rejectTransaction(Long transactionId, Long userId) {

        // Find the transaction
        Transaction transaction = transactionRepository.findById(transactionId).orElseThrow(() ->
                new ResourceNotFoundException("Transaction not found"));

        // Find the confirmation record
        TransactionConfirmation confirmation = confirmationRepository.findByTransaction_Id(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Confirmation record not found"));

        // Check whether the user owns the source account
        if(!transaction.getSourceAccount().getAppUser().getId().equals(userId))
        {

            throw new IllegalArgumentException("You are not authorised to reject this transaction");
        }

        // Check whether the transaction is pending
        if(transaction.getStatus() != TransactionStatus.PENDING)
        {
            throw new IllegalArgumentException("This transaction is no longer pending");
        }

        // Check whether the confirmation is pending
        if(confirmation.getConfirmationStatus() != TransactionConfirmation.ConfirmationStatus.PENDING)
        {
            throw new IllegalArgumentException("This confirmation has already been processed");
        }

        // Update transaction status
        transaction.setStatus(TransactionStatus.REJECTED);
        transactionRepository.save(transaction);

        // Update confirmation details
        confirmation.setConfirmationStatus(TransactionConfirmation.ConfirmationStatus.REJECTED);

        confirmation.setConfirmedBy(transaction.getSourceAccount().getAppUser());

        confirmation.setConfirmationDate(LocalDateTime.now());

        TransactionConfirmation savedConfirmation = confirmationRepository.save(confirmation);

        return convertToResponse(savedConfirmation);
    }
}

