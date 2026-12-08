package com.banking.service;

import com.banking.dto.request.AccountRequest;
import com.banking.dto.response.AccountResponse;
import com.banking.entity.Account;
import com.banking.entity.AppUser;
import com.banking.exception.ResourceNotFoundException;
import com.banking.repository.AccountRepository;
import com.banking.repository.AppUserRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;

@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final AppUserRepository appUserRepository;

    // Random-number generator
    private static final SecureRandom RANDOM = new SecureRandom();

    public AccountService(AccountRepository accountRepository, AppUserRepository appUserRepository) {
        this.accountRepository = accountRepository;
        this.appUserRepository = appUserRepository;
    }

    // Convert Account entity into AccountResponse DTO
    private AccountResponse convertToResponse(Account account) {

        AccountResponse response = new AccountResponse();

        response.setId(account.getId());
        response.setAccountNumber(account.getAccountNumber());
        response.setAccountType(account.getAccountType());
        response.setBalance(account.getBalance());
        response.setCreatedDate(account.getCreatedDate());
        response.setActive(account.isActive());

        return response;
    }

    // Create a new account
    public AccountResponse createAccount(Long userId, AccountRequest request) {

        // Find the user who owns the account
        AppUser appUser = appUserRepository.findByIdAndDeletedFalse(userId).orElseThrow(() ->
                new ResourceNotFoundException("User not found with ID: " + userId));

        // Check whether the user is active
        if(!appUser.isActive())
        {
            throw new IllegalArgumentException("Cannot create an account for an inactive user");
        }

        // Check whether the user has reached the maximum account limit
        long accountCount = accountRepository.findByAppUser_Id(userId).size();

        if(accountCount >= 3)
        {
            throw new IllegalArgumentException("You cannot create more than three accounts");
        }

        // Get account type from request
        if(request == null || request.getAccountType() == null)
        {
            throw new IllegalArgumentException("Account type is required");
        }

        String accountType = request.getAccountType().trim().toUpperCase();

        // Validate account type
        if(!List.of("SAVINGS", "CHEQUE", "BUSINESS").contains(accountType))
        {
            throw new IllegalArgumentException("Invalid account type");
        }

        // Create a new account
        Account account = new Account();

        account.setAccountNumber(generateAccountNumber());
        account.setAccountType(accountType);
        account.setBalance(BigDecimal.ZERO);
        account.setAppUser(appUser);

        // Save account and return response DTO
        Account savedAccount = accountRepository.save(account);

        return convertToResponse(savedAccount);
    }

    // Generate a unique eight-digit account number
    private Integer generateAccountNumber() {

        Integer accountNumber;

        do
        {
            accountNumber = 10_000_000 + RANDOM.nextInt(90_000_000);
        }
        while(accountRepository.existsByAccountNumber(accountNumber));

        return accountNumber;
    }

    // Retrieve an account by account number
    public AccountResponse getAccountByAccountNumber(Integer accountNumber) {

        Account account = accountRepository.findByAccountNumber(accountNumber).orElseThrow(() ->
                new ResourceNotFoundException("Account not found: " + accountNumber));

        return convertToResponse(account);
    }

    // Retrieve all accounts belonging to a particular user
    public List<AccountResponse> getAccountsByUserId(Long userId) {

        // Check whether the user exists and has not been deleted
        AppUser appUser = appUserRepository.findByIdAndDeletedFalse(userId).orElseThrow(() ->
                new ResourceNotFoundException("User not found with ID: " + userId));

        // Retrieve the user's accounts
        List<Account> accounts = accountRepository.findByAppUser_Id(userId);

        // Convert each account into an AccountResponse
        return accounts.stream().map(this::convertToResponse).toList();
    }

    // Retrieve all accounts belonging to a customer for ADMIN access
    public List<AccountResponse> getAccountsByUserIdForAdmin(Long userId) {

        // Find the user, including soft-deleted users
        appUserRepository.findById(userId).orElseThrow(() ->
                new ResourceNotFoundException("User not found with ID: " + userId));

        // Retrieve the customer's accounts
        List<Account> accounts = accountRepository.findByAppUser_Id(userId);

        // Convert each account into an AccountResponse
        return accounts.stream().map(this::convertToResponse).toList();
    }

    // Retrieve all accounts
    public List<AccountResponse> getAllAccounts() {

        List<Account> accounts = accountRepository.findAll();

        return accounts.stream().map(this::convertToResponse).toList();
    }

    // Retrieve accounts belonging to the currently authenticated user
    public List<AccountResponse> getAccountsByUserEmail(String email) {

        AppUser appUser = appUserRepository.findByEmail(email).filter(user -> !user.isDeleted() && user.isActive())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Account> accounts = accountRepository.findByAppUser_Id(appUser.getId());

        return accounts.stream()
                .map(this::convertToResponse)
                .toList();
    }

    public AccountResponse createAccountByUserEmail(String email, AccountRequest request) {

        AppUser appUser = appUserRepository.findByEmail(email).filter(user -> !user.isDeleted() && user.isActive())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return createAccount(appUser.getId(), request);
    }

    // Find an account belonging to the authenticated user
    private Account findOwnedAccount(Integer accountNumber, String email) {

        AppUser appUser = appUserRepository.findByEmail(email).filter(user -> !user.isDeleted() && user.isActive())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        // Prevent users from accessing another user's account
        if(!account.getAppUser().getId().equals(appUser.getId()))
        {
            throw new ResourceNotFoundException("Account not found");
        }

        return account;
    }

    // Deactivate an account
    public AccountResponse deactivateAccount(Integer accountNumber, String email) {

        Account account = findOwnedAccount(accountNumber, email);

        if(!account.isActive())
        {
            throw new IllegalArgumentException("Account is already deactivated");
        }

        account.setActive(false);

        Account updatedAccount = accountRepository.save(account);

        return convertToResponse(updatedAccount);
    }

    // Activate an account
    public AccountResponse activateAccount(Integer accountNumber, String email) {

        Account account = findOwnedAccount(accountNumber, email);

        if(account.isActive())
        {
            throw new IllegalArgumentException("Account is already activated");
        }

        account.setActive(true);

        Account updatedAccount = accountRepository.save(account);

        return convertToResponse(updatedAccount);
    }
}

