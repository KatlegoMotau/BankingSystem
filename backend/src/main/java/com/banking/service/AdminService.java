package com.banking.service;

import com.banking.entity.Account;
import com.banking.entity.AppUser;
import com.banking.enums.Role;
import com.banking.repository.AccountRepository;
import com.banking.repository.AppUserRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminService {

    private final AppUserRepository appUserRepository;
    private final AccountRepository accountRepository;

    public AdminService(AppUserRepository appUserRepository, AccountRepository accountRepository) {
        this.appUserRepository = appUserRepository;
        this.accountRepository = accountRepository;
    }

    // Check whether the person performing the operation is an administrator
    private AppUser getAdmin(Long adminId)
    {

        AppUser admin = appUserRepository.findByIdAndDeletedFalse(adminId).orElseThrow(() ->
                new RuntimeException("Administrator not found"));

        if(!admin.isActive() || admin.getRole() != Role.ADMIN)
        {
            throw new IllegalArgumentException("You are not authorised to perform this operation");
        }

        return admin;
    }

    // View all registered users
    public List<AppUser> getAllUsers(Long adminId) {

        getAdmin(adminId);

        return appUserRepository.findByRoleAndDeletedFalse(Role.APP_USER);
    }

    // View a particular user's details
    public AppUser getUserById(Long adminId, Long userId) {

        getAdmin(adminId);

        return appUserRepository.findByIdAndDeletedFalse(userId).orElseThrow(() ->
                new RuntimeException("User not found"));
    }

    // View all accounts belonging to a particular user
    public List<Account> getUserAccounts(Long adminId, Long userId) {

        getAdmin(adminId);

        AppUser user = getUserById(adminId, userId);

        if(user.getRole() != Role.APP_USER)
        {
            throw new IllegalArgumentException("The requested account does not belong to a normal user");
        }

        return accountRepository.findByAppUser_Id(userId);
    }

    // Deactivate a user's account
    @Transactional
    public Account deactivateAccount(Long adminId, Long accountId) {

        getAdmin(adminId);

        Account account = accountRepository.findById(accountId).orElseThrow(() ->
                new RuntimeException("Account not found"));

        if(!account.isActive())
        {
            throw new IllegalArgumentException(
                    "This account is already deactivated");
        }

        account.setActive(false);

        return accountRepository.save(account);
    }

    // Delete a user after all their accounts have been deactivated
    @Transactional
    public AppUser deleteUser(Long adminId, Long userId) {

        getAdmin(adminId);

        AppUser user = appUserRepository.findByIdAndDeletedFalse(userId).orElseThrow(() ->
                new RuntimeException("User not found"));

        if(user.getRole() != Role.APP_USER)
        {
            throw new IllegalArgumentException("Administrators cannot delete other administrator accounts through this operation");
        }

        boolean hasActiveAccounts = accountRepository.existsByAppUser_IdAndActiveTrue(userId);

        if(hasActiveAccounts)
        {
            throw new IllegalArgumentException("Cannot delete user. All accounts must be deactivated first");
        }

        user.setActive(false);
        user.setDeleted(true);

        return appUserRepository.save(user);
    }
}
