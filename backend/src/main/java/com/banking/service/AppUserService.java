package com.banking.service;

import com.banking.dto.request.ChangePasswordRequest;
import com.banking.dto.request.RegisterRequest;
import com.banking.dto.request.UpdateUserRequest;
import com.banking.dto.response.AppUserResponse;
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

    public AppUserService(AppUserRepository appUserRepository, PasswordEncoder passwordEncoder) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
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

        return appUserRepository.findByIdAndDeletedFalse(id).orElseThrow(() ->
                new ResourceNotFoundException("User not found with ID: " + id));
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

    // Retrieve all active, non-deleted user profiles
    public List<AppUserResponse> getAllUsers() {

        return appUserRepository.findByRoleAndDeletedFalse(Role.APP_USER).stream()
                .map(this::convertToResponse).toList();
    }

    // Retrieve a user by ID
    public AppUserResponse getUserById(Long id) {

        AppUser appUser = findUserById(id);

        return convertToResponse(appUser);
    }


    // Retrieve a user by identity number
    public AppUserResponse getUserByIdNumber(String idNumber) {

        AppUser appUser = appUserRepository.findByIdNumber(idNumber).filter(user -> !user.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with identity number"));

        return convertToResponse(appUser);
    }

    // Update user profile
    public AppUserResponse updateUser(Long id, UpdateUserRequest request) {

        AppUser existingUser = findUserById(id);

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

        return convertToResponse(updatedUser);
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

    // Change user password
    public void changePassword(Long id, ChangePasswordRequest request) {

        AppUser existingUser = findUserById(id);

        // Prevent users from changing their password when inactive
        if(!existingUser.isActive())
        {
            throw new IllegalArgumentException("Inactive users cannot change their password");
        }

        // Verify the current password
        if(!passwordEncoder.matches(request.getCurrentPassword(), existingUser.getPasswordHash()))
        {
            throw new IllegalArgumentException("Current password is incorrect");
        }

        // Validate the new password
        String newPassword = request.getNewPassword();

        if(newPassword == null || newPassword.length() < 8 || newPassword.length() > 72)
        {
            throw new IllegalArgumentException("Password must be between 8 and 72 characters");
        }

        // Hash the new password
        existingUser.setPasswordHash(passwordEncoder.encode(newPassword));

        // Save the updated password
        appUserRepository.save(existingUser);
    }
}
