package com.banking.repository;

import com.banking.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    Optional<Transaction> findByReferenceNumber(String referenceNumber);

    List<Transaction> findBySourceAccount_AccountNumberOrDestinationAccount_AccountNumber(
            Integer sourceAccountNumber, Integer destinationAccountNumber);

    // Retrieve transactions associated with a particular user's accounts
    List<Transaction> findBySourceAccount_AppUser_IdOrDestinationAccount_AppUser_Id(
            Long sourceUserId, Long destinationUserId);
}