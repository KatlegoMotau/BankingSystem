package com.banking.service;

import com.banking.dto.request.ChangePasswordRequest;
import com.banking.dto.request.RegisterRequest;
import com.banking.dto.request.UpdateUserRequest;
import com.banking.dto.response.AppUserResponse;
import com.banking.dto.response.ProfileResponse;
import com.banking.dto.response.AdminCustomerDetailsResponse;
import com.banking.dto.response.AccountResponse;
import com.banking.dto.response.TransactionResponse;
import com.banking.entity.AppUser;
import com.banking.enums.Role;
import com.banking.exception.DuplicateResourceException;
import com.banking.exception.ResourceNotFoundException;
import com.banking.repository.AppUserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
public class AppUserService {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final AccountService accountService;
    private final TransactionService transactionService;

    public AppUserService(AppUserRepository appUserRepository, PasswordEncoder passwordEncoder, AccountService accountService, TransactionService transactionService) {

        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.accountService = accountService;
        this.transactionService = transactionService;
    }

    // Convert AppUser entity into AppUserResponse DTO
    private AppUserResponse convertToResponse(AppUser appUser) {

        AppUserResponse response = new AppUserResponse();

        response.setId(appUser.getId());
        response.setFirstName(appUser.getFirstName());
        response.setMiddleName(appUser.getMiddleName());
        response.setLastName(appUser.getLastName());
        response.setGender(appUser.getGender());
        response.setBirthDate(appUser.getBirthDate());
        response.setIdNumber(appUser.getIdNumber());
        response.setEmail(appUser.getEmail());
        response.setAddress(appUser.getAddress());
        response.setEmploymentStatus(appUser.getEmploymentStatus());
        response.setRole(appUser.getRole());
        response.setActive(appUser.isActive());

        return response;
    }

    // Retrieve a user entity internally
    private AppUser findUserById(Long id) {

        return appUserRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + id));
    }

    // Retrieve the currently authenticated user's complete profile
    public ProfileResponse getCurrentUser(String email) {

        AppUser appUser = appUserRepository.findByEmail(email).filter(user -> !user.isDeleted() && user.isActive())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return new ProfileResponse(
                appUser.getId(),
                appUser.getFirstName(),
                appUser.getMiddleName(),
                appUser.getLastName(),
                appUser.getEmail(),
                appUser.getAddress(),
                appUser.getEmploymentStatus()
        );
    }

    // Register a new user
    public AppUserResponse registerUser(RegisterRequest request) {

        if(appUserRepository.existsByEmail(request.getEmail()))
        {
            throw new DuplicateResourceException("Email is already registered");
        }

        if(appUserRepository.existsByIdNumber(request.getIdNumber()))
        {
            throw new DuplicateResourceException("ID number is already registered");
        }

        AppUser appUser = new AppUser();

        appUser.setFirstName(request.getFirstName());
        appUser.setMiddleName(request.getMiddleName());
        appUser.setLastName(request.getLastName());
        appUser.setGender(request.getGender());
        appUser.setBirthDate(request.getBirthDate());
        appUser.setIdNumber(request.getIdNumber());
        appUser.setAddress(request.getAddress());
        appUser.setEmploymentStatus(request.getEmploymentStatus());
        appUser.setEmail(request.getEmail());

        // Hash the original password
        appUser.setPasswordHash(passwordEncoder.encode(request.getPassword()));

        // Normal registration always creates a standard user
        appUser.setRole(Role.APP_USER);

        AppUser savedUser = appUserRepository.save(appUser);

        return convertToResponse(savedUser);
    }

    // Retrieve all non-deleted user profiles
    public List<AppUserResponse> getAllUsers() {

        return appUserRepository.findByRoleAndDeletedFalse(Role.APP_USER)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Retrieve all soft-deleted user profiles
    public List<AppUserResponse> getDeletedUsers() {

        return appUserRepository.findByRoleAndDeletedTrue(Role.APP_USER)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Retrieve a user by ID
    public AppUserResponse getUserById(Long id) {

        AppUser appUser = findUserById(id);

        return convertToResponse(appUser);
    }

    // Retrieve complete customer details for ADMIN access
    public AdminCustomerDetailsResponse getCustomerDetailsForAdmin(Long id) {

        // Find the customer, including soft-deleted customers
        AppUser appUser = appUserRepository.findById(id).orElseThrow(() ->
                new ResourceNotFoundException("User not found with ID: " + id));

        // Only standard customers can be retrieved through this method
        if(appUser.getRole() != Role.APP_USER)
        {
            throw new ResourceNotFoundException("Customer not found with ID: " + id);
        }

        // Retrieve the customer's profile
        AppUserResponse userResponse = convertToResponse(appUser);

        // Retrieve the customer's accounts
        List<AccountResponse> accounts = accountService.getAccountsByUserIdForAdmin(id);

        // Retrieve the customer's transaction history
        List<TransactionResponse> transactions = transactionService.getTransactionsByUserIdForAdmin(id);

        // Combine all customer information into one response
        return new AdminCustomerDetailsResponse(
                userResponse,
                appUser.getCreatedDate(),
                appUser.isDeleted(),
                accounts,
                transactions
        );
    }

    // Retrieve a user by identity number
    public AppUserResponse getUserByIdNumber(String idNumber) {

        AppUser appUser = appUserRepository.findByIdNumber(idNumber)
                .filter(user -> !user.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with identity number"));

        return convertToResponse(appUser);
    }

    // Update the currently authenticated user's profile
    public ProfileResponse updateUser(String email, UpdateUserRequest request) {

        AppUser existingUser = appUserRepository.findByEmail(email)
                .filter(user -> !user.isDeleted() && user.isActive())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Check whether the new email belongs to another user
        if (!Objects.equals(existingUser.getEmail(), request.getEmail()) && appUserRepository.existsByEmail(request.getEmail()))
        {
            throw new DuplicateResourceException("Email is already registered");
        }

        existingUser.setFirstName(request.getFirstName());
        existingUser.setMiddleName(request.getMiddleName());
        existingUser.setLastName(request.getLastName());
        existingUser.setEmail(request.getEmail());
        existingUser.setAddress(request.getAddress());
        existingUser.setEmploymentStatus(request.getEmploymentStatus());

        AppUser updatedUser = appUserRepository.save(existingUser);

        return new ProfileResponse(
                updatedUser.getId(),
                updatedUser.getFirstName(),
                updatedUser.getMiddleName(),
                updatedUser.getLastName(),
                updatedUser.getEmail(),
                updatedUser.getAddress(),
                updatedUser.getEmploymentStatus()
        );
    }

    // Deactivate a user
    public AppUserResponse deactivateUser(Long id) {

        AppUser existingUser = findUserById(id);

        if(!existingUser.isActive())
        {
            throw new IllegalArgumentException("User account is already deactivated");
        }

        existingUser.setActive(false);

        AppUser updatedUser = appUserRepository.save(existingUser);

        return convertToResponse(updatedUser);
    }

    // Activate a user
    public AppUserResponse activateUser(Long id) {

        AppUser existingUser = findUserById(id);

        if(existingUser.isActive())
        {
            throw new IllegalArgumentException("User account is already activated");
        }

        existingUser.setActive(true);

        AppUser updatedUser = appUserRepository.save(existingUser);

        return convertToResponse(updatedUser);
    }

    // Soft-delete a user
    public AppUserResponse softDeleteUser(Long id) {

        AppUser existingUser = findUserById(id);

        // Only standard users can be soft-deleted
        if(existingUser.getRole() != Role.APP_USER)
        {
            throw new IllegalArgumentException("Only standard users can be deleted");
        }

        // Prevent the user from logging in
        existingUser.setActive(false);

        // Mark the user as deleted without removing their records
        existingUser.setDeleted(true);

        AppUser updatedUser = appUserRepository.save(existingUser);

        return convertToResponse(updatedUser);
    }

    // Restore a soft-deleted user
    public AppUserResponse restoreUser(Long id) {

        // Find the user, including soft-deleted users
        AppUser existingUser = appUserRepository.findById(id).orElseThrow(() ->
                new ResourceNotFoundException("User not found with ID: " + id));

        // Only standard users can be restored
        if(existingUser.getRole() != Role.APP_USER)
        {
            throw new IllegalArgumentException("Only standard users can be restored");
        }

        // Check whether the user is already restored
        if(!existingUser.isDeleted())
        {
            throw new IllegalArgumentException("User account is not deleted");
        }

        // Restore the user without automatically activating the account
        existingUser.setDeleted(false);
        existingUser.setActive(false);

        AppUser updatedUser = appUserRepository.save(existingUser);

        return convertToResponse(updatedUser);
    }

    // Change the currently authenticated user's password
    public void changePassword(String email, ChangePasswordRequest request) {

        AppUser existingUser = appUserRepository.findByEmail(email)
                .filter(user -> !user.isDeleted() && user.isActive())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Verify the current password
        if (!passwordEncoder.matches(request.getCurrentPassword(), existingUser.getPasswordHash()))
        {
            throw new IllegalArgumentException("Current password is incorrect");
        }

        // Retrieve the new password
        String newPassword = request.getNewPassword();

        // Validate the new password
        if (newPassword == null || newPassword.length() < 8 || newPassword.length() > 72)
        {
            throw new IllegalArgumentException("Password must be between 8 and 72 characters");
        }

        // Confirm that both new passwords match
        if (!newPassword.equals(request.getConfirmPassword()))
        {
            throw new IllegalArgumentException("New passwords do not match");
        }

        // Prevent reusing the current password
        if (passwordEncoder.matches(newPassword, existingUser.getPasswordHash()))
        {
            throw new IllegalArgumentException("New password must be different from the current password");
        }

        // Hash the new password
        existingUser.setPasswordHash(passwordEncoder.encode(newPassword));

        // Save the updated password
        appUserRepository.save(existingUser);
    }
}
