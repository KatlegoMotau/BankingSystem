package com.banking.service;

import com.banking.dto.response.TransactionResponse;
import com.banking.entity.Account;
import com.banking.entity.AppUser;
import com.banking.entity.Transaction;
import com.banking.entity.TransactionConfirmation;
import com.banking.enums.TransactionStatus;
import com.banking.exception.ResourceNotFoundException;
import com.banking.repository.AccountRepository;
import com.banking.repository.AppUserRepository;
import com.banking.repository.TransactionConfirmationRepository;
import com.banking.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final TransactionConfirmationRepository transactionConfirmationRepository;
    private final AppUserRepository appUserRepository;

    public TransactionService(TransactionRepository transactionRepository, AccountRepository accountRepository, TransactionConfirmationRepository transactionConfirmationRepository, AppUserRepository appUserRepository) {

        this.transactionRepository = transactionRepository;
        this.accountRepository = accountRepository;
        this.transactionConfirmationRepository = transactionConfirmationRepository;
        this.appUserRepository = appUserRepository;
    }

    // Find the authenticated user
    private AppUser getAuthenticatedUser(String email) {

        return appUserRepository.findByEmail(email).filter(user -> !user.isDeleted() && user.isActive())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    // Check whether an account belongs to the authenticated user
    private void validateAccountOwnership(Account account, AppUser user) {

        if(!account.getAppUser().getId().equals(user.getId()))
        {
            throw new ResourceNotFoundException("Account not found");
        }
    }

    // Check whether the accounts in a transaction belong to the user
    private void validateTransactionOwnership(Transaction transaction, AppUser user) {

        if(transaction.getSourceAccount() != null)
        {
            validateAccountOwnership(transaction.getSourceAccount(), user);
        }

        if(transaction.getDestinationAccount() != null)
        {
            validateAccountOwnership(transaction.getDestinationAccount(), user);
        }
    }

    // Deposit simulated funds into an account
    @Transactional
    public Transaction depositFunds(String email, Integer accountNumber, BigDecimal amount, String description) {

        AppUser user = getAuthenticatedUser(email);

        // Validate the deposit amount
        if(amount == null || amount.compareTo(BigDecimal.ZERO) <= 0)
        {
            throw new IllegalArgumentException("Deposit amount must be greater than zero");
        }

        // Validate the account number
        if(accountNumber == null)
        {
            throw new IllegalArgumentException("Account number is required");
        }

        // Find the selected account
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        // Verify account ownership
        validateAccountOwnership(account, user);

        // Check whether the account is active
        if(!account.isActive())
        {
            throw new IllegalArgumentException("Cannot deposit into an inactive account");
        }

        // Update the account balance
        account.setBalance(account.getBalance().add(amount));

        // Save the updated account
        accountRepository.save(account);

        // Create a deposit transaction record
        Transaction transaction = new Transaction();

        transaction.setReferenceNumber(UUID.randomUUID().toString());
        transaction.setTransactionType("DEPOSIT");
        transaction.setAmount(amount);
        transaction.setStatus(TransactionStatus.COMPLETED);

        // Use the supplied description or a default description
        if(description == null || description.isBlank())
        {
            transaction.setDescription("Account deposit");
        }
        else
        {
            transaction.setDescription(description.trim());
        }

        // A deposit does not have a source account
        transaction.setSourceAccount(null);
        transaction.setDestinationAccount(account);

        // Save the transaction record
        return transactionRepository.save(transaction);
    }

    // Transfer simulated funds between two accounts
    @Transactional
    public Transaction transferFunds(String email, Integer sourceAccountNumber, Integer destinationAccountNumber, BigDecimal amount, String description) {

        AppUser user = getAuthenticatedUser(email);

        // Validate the transfer amount
        if(amount == null || amount.compareTo(BigDecimal.ZERO) <= 0)
        {
            throw new IllegalArgumentException("Transfer amount must be greater than zero");
        }

        // Validate account numbers
        if(sourceAccountNumber == null || destinationAccountNumber == null)
        {
            throw new IllegalArgumentException("Source and destination account numbers are required");
        }

        // Prevent transferring to the same account
        if(sourceAccountNumber.equals(destinationAccountNumber))
        {
            throw new IllegalArgumentException("Source and destination accounts cannot be the same");
        }

        // Find the source account
        Account sourceAccount = accountRepository.findByAccountNumber(sourceAccountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Source account not found"));

        // Find the destination account
        Account destinationAccount = accountRepository.findByAccountNumber(destinationAccountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Destination account not found"));

        // Verify account ownership
        validateAccountOwnership(sourceAccount, user);
        validateAccountOwnership(destinationAccount, user);

        // Check whether both accounts are active
        if(!sourceAccount.isActive() || !destinationAccount.isActive())
        {
            throw new IllegalArgumentException("Both accounts must be active");
        }

        // Check whether the source account has sufficient funds
        if(sourceAccount.getBalance().compareTo(amount) < 0)
        {
            throw new IllegalArgumentException("Insufficient funds");
        }

        // Create a transaction record
        Transaction transaction = new Transaction();

        transaction.setReferenceNumber(UUID.randomUUID().toString());
        transaction.setTransactionType("TRANSFER");
        transaction.setAmount(amount);
        transaction.setStatus(TransactionStatus.PENDING);

        // Use the supplied description or a default description
        if(description == null || description.isBlank())
        {
            transaction.setDescription("Account transfer");
        }
        else
        {
            transaction.setDescription(description.trim());
        }

        transaction.setSourceAccount(sourceAccount);
        transaction.setDestinationAccount(destinationAccount);

        // Save the transaction first
        Transaction savedTransaction = transactionRepository.save(transaction);

        // Create a confirmation record
        TransactionConfirmation confirmation = new TransactionConfirmation();

        confirmation.setTransaction(savedTransaction);
        confirmation.setConfirmationReference(UUID.randomUUID().toString());
        confirmation.setConfirmationStatus(TransactionConfirmation.ConfirmationStatus.PENDING);
        confirmation.setTransactionType(savedTransaction.getTransactionType());

        // Save the confirmation record
        transactionConfirmationRepository.save(confirmation);

        return savedTransaction;
    }

    // Retrieve a transaction by ID belonging to the authenticated user
    public Transaction getTransactionById(String email, Long id) {

        AppUser user = getAuthenticatedUser(email);

        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        validateTransactionOwnership(transaction, user);

        return transaction;
    }

    // Retrieve a transaction by reference number belonging to the authenticated user
    public Transaction getTransactionByReference(String email, String referenceNumber) {

        AppUser user = getAuthenticatedUser(email);

        Transaction transaction = transactionRepository.findByReferenceNumber(referenceNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        validateTransactionOwnership(transaction, user);

        return transaction;
    }

    // Retrieve transactions belonging to the authenticated user's account
    public List<Transaction> getTransactionsByAccount(String email, Integer accountNumber) {

        AppUser user = getAuthenticatedUser(email);

        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        validateAccountOwnership(account, user);

        return transactionRepository
                .findBySourceAccount_AccountNumberOrDestinationAccount_AccountNumber(accountNumber, accountNumber);
    }

    // Retrieve all transactions - ADMIN access only
    public List<Transaction> getAllTransactions() {

        return transactionRepository.findAll();
    }

    // Convert Transaction entity into TransactionResponse DTO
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

    // Retrieve transactions belonging to a customer - ADMIN access only
    @Transactional(readOnly = true)
    public List<TransactionResponse> getTransactionsByUserIdForAdmin(Long userId) {

        // Check whether the user exists, including soft-deleted users
        AppUser user = appUserRepository.findById(userId).orElseThrow(() ->
                new ResourceNotFoundException("User not found with ID: " + userId));

        // Only retrieve transactions for standard customers
        if(user.getRole() != com.banking.enums.Role.APP_USER)
        {
            throw new ResourceNotFoundException("Customer not found with ID: " + userId);
        }

        // Retrieve transactions associated with the customer's accounts
        List<Transaction> transactions = transactionRepository
                .findBySourceAccount_AppUser_IdOrDestinationAccount_AppUser_Id(userId, userId);

        // Convert each transaction into a TransactionResponse
        return transactions.stream().map(this::convertToResponse).toList();
    }
}
