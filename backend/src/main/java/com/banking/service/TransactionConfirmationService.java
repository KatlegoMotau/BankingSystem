package com.banking.service;

import com.banking.entity.Account;
import com.banking.entity.Transaction;
import com.banking.entity.TransactionConfirmation;
import com.banking.repository.AccountRepository;
import com.banking.repository.TransactionConfirmationRepository;
import com.banking.repository.TransactionRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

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

    @Transactional
    public TransactionConfirmation confirmTransaction(Long transactionId, Long userId){

        Transaction transaction = transactionRepository.findById(transactionId).orElseThrow(() ->
                new RuntimeException("Transaction not found"));

        TransactionConfirmation confirmation = confirmationRepository.findByTransaction_Id(transactionId).orElseThrow(() ->
                new RuntimeException("Confirmation record not found"));

        // Checks the user's ownership
        if(!transaction.getSourceAccount().getAppUser().getId().equals(userId))
        {
            throw new IllegalArgumentException("You are not authorised to confirm this transaction");
        }

        // Checks the transaction status
        if(!"PENDING".equalsIgnoreCase(transaction.getStatus()))
        {
            throw new IllegalArgumentException("This transaction is no longer pending");
        }

        Account sourceAccount = transaction.getSourceAccount();
        Account destinationAccount = transaction.getDestinationAccount();

        if (sourceAccount.getBalance().compareTo(transaction.getAmount()) < 0)
        {
            throw new IllegalArgumentException("Insufficient funds");
        }

        // Update account balances
        sourceAccount.setBalance(sourceAccount.getBalance().subtract(transaction.getAmount()));

        destinationAccount.setBalance(destinationAccount.getBalance().add(transaction.getAmount()));

        accountRepository.save(sourceAccount);
        accountRepository.save(destinationAccount);

        // Update transaction status
        transaction.setStatus("COMPLETED");
        transactionRepository.save(transaction);

        // Update confirmation details
        confirmation.setConfirmationStatus(TransactionConfirmation.ConfirmationStatus.CONFIRMED);
        confirmation.setConfirmedBy(transaction.getSourceAccount().getAppUser());
        confirmation.setConfirmationDate(LocalDateTime.now());

        return confirmationRepository.save(confirmation);
    }

    @Transactional
    public TransactionConfirmation rejectTransaction(Long transactionId, Long userId) {

        Transaction transaction = transactionRepository.findById(transactionId).orElseThrow(() ->
                new RuntimeException("Transaction not found"));

        TransactionConfirmation confirmation = confirmationRepository.findByTransaction_Id(transactionId).orElseThrow(() ->
                new RuntimeException("Confirmation record not found"));

        if(!transaction.getSourceAccount().getAppUser().getId().equals(userId))
        {
            throw new IllegalArgumentException("You are not authorised to reject this transaction");
        }

        if(!"PENDING".equalsIgnoreCase(transaction.getStatus()))
        {
            throw new IllegalArgumentException("This transaction is no longer pending");
        }

        transaction.setStatus("REJECTED");
        transactionRepository.save(transaction);

        confirmation.setConfirmationStatus(TransactionConfirmation.ConfirmationStatus.REJECTED);
        confirmation.setConfirmedBy(transaction.getSourceAccount().getAppUser());
        confirmation.setConfirmationDate(LocalDateTime.now());

        return confirmationRepository.save(confirmation);
    }
}
