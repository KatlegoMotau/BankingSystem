package com.banking.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;

@Entity
@Table(name = "transaction_confirmations")
public class TransactionConfirmation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Transaction being confirmed
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "transaction_id", unique = true, nullable = false)
    private Transaction transaction;

    // Unique confirmation reference
    @Column(unique = true, nullable = false)
    private String confirmationReference;

    @Enumerated(EnumType.STRING)
    private ConfirmationStatus confirmationStatus;

    @NotBlank(message = "Transaction type is required")
    private String transactionType;

    // Date and time of confirmation
    private LocalDateTime confirmationDate;

    // User who confirmed it
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "confirmed_by_user_id")
    private AppUser confirmedBy;

    public TransactionConfirmation() {
    }

    public TransactionConfirmation(Long id, Transaction transaction, String confirmationReference, ConfirmationStatus confirmationStatus, String transactionType, LocalDateTime confirmationDate, AppUser confirmedBy) {
        this.id = id;
        this.transaction = transaction;
        this.confirmationReference = confirmationReference;
        this.confirmationStatus = confirmationStatus;
        this.transactionType = transactionType;
        this.confirmationDate = confirmationDate;
        this.confirmedBy = confirmedBy;
    }

    @PrePersist
    public void prePersist() {

        if(confirmationStatus == null)
        {
            confirmationStatus = ConfirmationStatus.PENDING;
        }
    }

    public enum ConfirmationStatus {
        PENDING,
        CONFIRMED,
        REJECTED
    }

    // Updates the confirmation status and records the confirmation time
    public void confirmTransaction() {
        this.confirmationStatus = ConfirmationStatus.CONFIRMED;
        this.confirmationDate = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Transaction getTransaction() {
        return transaction;
    }

    public void setTransaction(Transaction transaction) {
        this.transaction = transaction;
    }

    public String getConfirmationReference() {
        return confirmationReference;
    }

    public void setConfirmationReference(String confirmationReference) {
        this.confirmationReference = confirmationReference;
    }

    public ConfirmationStatus getConfirmationStatus() {
        return confirmationStatus;
    }

    public void setConfirmationStatus(ConfirmationStatus confirmationStatus) {
        this.confirmationStatus = confirmationStatus;
    }

    public String getTransactionType() {
        return transactionType;
    }

    public void setTransactionType(String transactionType) {
        this.transactionType = transactionType;
    }

    public LocalDateTime getConfirmationDate() {
        return confirmationDate;
    }

    public void setConfirmationDate(LocalDateTime confirmationDate) {
        this.confirmationDate = confirmationDate;
    }

    public AppUser getConfirmedBy() {
        return confirmedBy;
    }

    public void setConfirmedBy(AppUser confirmedBy) {
        this.confirmedBy = confirmedBy;
    }
}
