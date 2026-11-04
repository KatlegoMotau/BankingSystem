package com.banking.repository;

import com.banking.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {

    Optional<Account> findByAccountNumber(Integer accountNumber);

    boolean existsByAccountNumber(Integer accountNumber);

    List<Account> findByAppUser_Id(Long userId);

    boolean existsByAppUser_IdAndActiveTrue(Long userId);
}
