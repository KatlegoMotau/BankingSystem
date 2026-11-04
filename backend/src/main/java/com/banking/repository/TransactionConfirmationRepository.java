package com.banking.repository;

import com.banking.entity.TransactionConfirmation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TransactionConfirmationRepository extends JpaRepository<TransactionConfirmation, Long> {

    Optional<TransactionConfirmation> findByTransaction_Id(Long transactionId);
}
