package com.banking.service;

import com.banking.entity.Account;
import com.banking.entity.AppUser;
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

    public Account createAccount(Long userId, String accountType) {

        // Find the user who owns the account
        AppUser appUser = appUserRepository.findById(userId).orElseThrow(() ->
                        new RuntimeException("User not found with ID: " + userId));

        // Checks whether the user is active
        if (!appUser.isActive())
        {
            throw new IllegalArgumentException("Cannot create an account for an inactive user");
        }

        // Validate account type
        if (accountType == null || !List.of("SAVINGS", "CHEQUE", "BUSINESS").contains(accountType.trim().toUpperCase()))
        {
            throw new IllegalArgumentException("Invalid account type");
        }

        // Create a new account
        Account account = new Account();

        account.setAccountNumber(generateAccountNumber());
        account.setAccountType(accountType.trim().toUpperCase());
        account.setBalance(BigDecimal.ZERO);
        account.setAppUser(appUser);

        return accountRepository.save(account);
    }

    // Generate a unique eight-digit account number
    private Integer generateAccountNumber() {

        Integer accountNumber;

        do
        {
            accountNumber = 10_000_000 + RANDOM.nextInt(90_000_000);
        }
        while (accountRepository.existsByAccountNumber(accountNumber));

        return accountNumber;
    }

    // Retrieve an account by account number
    public Account getAccountByAccountNumber(Integer accountNumber) {

        return accountRepository.findByAccountNumber(accountNumber).orElseThrow(() ->
                        new RuntimeException("Account not found: " + accountNumber));
    }

    // Retrieve all accounts belonging to a particular user
    public List<Account> getAccountsByUserId(Long userId) {

        if (!appUserRepository.existsById(userId))
        {
            throw new RuntimeException("User not found with ID: " + userId);
        }

        return accountRepository.findByAppUser_Id(userId);
    }

    // Retrieve all accounts
    public List<Account> getAllAccounts() {

        return accountRepository.findAll();
    }
}
