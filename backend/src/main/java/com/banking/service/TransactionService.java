package com.banking.service;

import com.banking.entity.Account;
import com.banking.entity.Transaction;
import com.banking.entity.TransactionConfirmation;
import com.banking.enums.TransactionStatus;
import com.banking.exception.ResourceNotFoundException;
import com.banking.repository.AccountRepository;
import com.banking.repository.TransactionConfirmationRepository;
import com.banking.repository.TransactionRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final TransactionConfirmationRepository transactionConfirmationRepository;

    public TransactionService(TransactionRepository transactionRepository, AccountRepository accountRepository, TransactionConfirmationRepository transactionConfirmationRepository) {
        this.transactionRepository = transactionRepository;
        this.accountRepository = accountRepository;
        this.transactionConfirmationRepository = transactionConfirmationRepository;
    }

    // Transfer simulated funds between two accounts
    @Transactional
    public Transaction transferFunds(Long userId, Integer sourceAccountNumber, Integer destinationAccountNumber, BigDecimal amount) {

        // Validate the transfer amount
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0)
        {
            throw new IllegalArgumentException("Transfer amount must be greater than zero");
        }

        // Prevent transferring to the same account
        if (sourceAccountNumber.equals(destinationAccountNumber))
        {
            throw new IllegalArgumentException("Source and destination accounts cannot be the same");
        }

        // Find the source account
        Account sourceAccount = accountRepository.findByAccountNumber(sourceAccountNumber).orElseThrow(() ->
                        new ResourceNotFoundException("Source account not found"));

        // Find the destination account
        Account destinationAccount = accountRepository.findByAccountNumber(destinationAccountNumber).orElseThrow(() ->
                        new ResourceNotFoundException("Destination account not found"));

        // Verify that the source account belongs to the requesting user
        if (!sourceAccount.getAppUser().getId().equals(userId))
        {
            throw new IllegalArgumentException("You are not authorised to transfer from this account");
        }

        // Check whether the source account has sufficient funds
        if (sourceAccount.getBalance().compareTo(amount) < 0)
        {
            throw new IllegalArgumentException("Insufficient funds");
        }

        /* Deduct the amount from the source account
        sourceAccount.setBalance(sourceAccount.getBalance().subtract(amount));

        // Add the amount to the destination account
        destinationAccount.setBalance(destinationAccount.getBalance().add(amount));

        // Save the updated account balances
        accountRepository.save(sourceAccount);
        accountRepository.save(destinationAccount); */

        // Create a transaction record
        Transaction transaction = new Transaction();

        transaction.setReferenceNumber(UUID.randomUUID().toString());
        transaction.setTransactionType("TRANSFER");
        transaction.setAmount(amount);
        transaction.setStatus(TransactionStatus.PENDING);
        transaction.setDescription("Account transfer");
        transaction.setSourceAccount(sourceAccount);
        transaction.setDestinationAccount(destinationAccount);

        // Save the transaction first
        Transaction savedTransaction = transactionRepository.save(transaction);

        // Create a confirmation record for the transaction
        TransactionConfirmation confirmation = new TransactionConfirmation();

        confirmation.setTransaction(savedTransaction);
        confirmation.setConfirmationReference(UUID.randomUUID().toString());
        confirmation.setConfirmationStatus(TransactionConfirmation.ConfirmationStatus.PENDING);
        confirmation.setTransactionType(savedTransaction.getTransactionType());

        // Save the confirmation record
        transactionConfirmationRepository.save(confirmation);

        // Return the saved transaction
        return savedTransaction;
    }

    // Retrieve a transaction by ID
    public Transaction getTransactionById(Long id){

        return transactionRepository.findById(id).orElseThrow(() -> new RuntimeException("Transaction not found: " + id));
    }

    // Retrieve a transaction by reference number
    public Transaction getTransactionByReference(String referenceNumber) {

        return transactionRepository.findByReferenceNumber(referenceNumber).orElseThrow(() ->
                        new ResourceNotFoundException("Transaction not found: " + referenceNumber));
    }

    // Retrieve transactions belonging to an account
    public List<Transaction> getTransactionsByAccount(Integer accountNumber) {

        return transactionRepository.findBySourceAccount_AccountNumberOrDestinationAccount_AccountNumber(accountNumber, accountNumber);
    }

    // Retrieve all transactions
    public List<Transaction> getAllTransactions() {

        return transactionRepository.findAll();
    }
}
