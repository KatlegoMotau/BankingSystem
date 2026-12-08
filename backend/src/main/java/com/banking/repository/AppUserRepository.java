package com.banking.repository;

import com.banking.entity.AppUser;
import com.banking.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {

    // Optional - is a Java class that represents a value that might or might not exist
    Optional<AppUser> findByIdNumber(String idNumber);

    boolean existsByIdNumber(String idNumber);

    Optional<AppUser> findByEmail(String email);

    boolean existsByEmail(String email);

    List<AppUser> findByRoleAndDeletedFalse(Role role);

    List<AppUser> findByRoleAndDeletedTrue(Role role);

    Optional<AppUser> findByIdAndDeletedFalse(Long id);

    // Count all non-deleted users with a specific role
    long countByRoleAndDeletedFalse(Role role);

    // Count active, non-deleted users with a specific role
    long countByRoleAndActiveTrueAndDeletedFalse(Role role);
}