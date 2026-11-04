package com.banking.service;

import com.banking.entity.AppUser;
import com.banking.repository.AppUserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AppUserService {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    public AppUserService(AppUserRepository appUserRepository, PasswordEncoder passwordEncoder) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Register a new user
    public AppUser registerUser(AppUser appUser) {

        // Checks if email already exists
        if (appUserRepository.existsByEmail(appUser.getEmail()))
        {
            throw new IllegalArgumentException("Email is already registered");
        }

        // Checks if ID number already exists
        if (appUserRepository.existsByIdNumber(appUser.getIdNumber()))
        {
            throw new IllegalArgumentException("ID number is already registered");
        }

        // Hash the password before saving
        appUser.setPasswordHash(passwordEncoder.encode(appUser.getPasswordHash()));

        return appUserRepository.save(appUser);
    }

    // Retrieve all users
    public List<AppUser> getAllUsers(){
        return appUserRepository.findAll();
    }

    // Retrieve a user by ID
    public AppUser getUserById(Long id) {
        return appUserRepository.findById(id).orElseThrow(() ->
                        new RuntimeException("User not found with ID: " + id));
    }

    // Retrieve a user by identity number
    public AppUser getUserByIdNumber(String idNumber){
        return appUserRepository.findByIdNumber(idNumber).orElseThrow(()
                -> new RuntimeException("User not found with id number: " + idNumber));
    }

    public AppUser updateUser(Long id, AppUser updatedUser){

        AppUser existingUser = getUserById(id);

        // Check whether the new email belongs to another user
        if (!existingUser.getEmail().equals(updatedUser.getEmail())
                && appUserRepository.existsByEmail(updatedUser.getEmail())) {

            throw new IllegalArgumentException("Email is already registered");
        }

        existingUser.setFirstName(updatedUser.getFirstName());
        existingUser.setMiddleName(updatedUser.getMiddleName());
        existingUser.setLastName(updatedUser.getLastName());
        existingUser.setEmail(updatedUser.getEmail());
        existingUser.setAddress(updatedUser.getAddress());
        existingUser.setEmploymentStatus(updatedUser.getEmploymentStatus());

        return appUserRepository.save(existingUser);
    }

    // Deactivate a user account
    public AppUser deactivateUser(Long id){

        AppUser existingUser = getUserById(id);

        existingUser.setActive(false);
        return appUserRepository.save(existingUser);
    }

    public void ChangePassword(Long id, String currentPassword, String newPassword){

        AppUser existingUser = getUserById(id);

        //Verify the current password
        if(!passwordEncoder.matches(currentPassword, existingUser.getPasswordHash()))
        {
            throw new IllegalArgumentException("Password is incorrect");
        }

        // Validate the new password
        if(newPassword == null || newPassword.length() < 8 || newPassword.length() > 12)
        {
            throw new IllegalArgumentException("Password must be 8-12 characters");
        }

        // Hash the new password
        existingUser.setPasswordHash(passwordEncoder.encode(newPassword));

        // Save the updated password
        appUserRepository.save(existingUser);
    }
}
