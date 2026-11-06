package com.banking.dto.response;

import com.banking.entity.TransactionConfirmation.ConfirmationStatus;

import java.time.LocalDateTime;

public class TransactionConfirmationResponse {

    private Long id;
    private String confirmationReference;
    private ConfirmationStatus confirmationStatus;
    private String transactionType;
    private LocalDateTime confirmationDate;
    private Long transactionId;
    private String transactionReference;

    public TransactionConfirmationResponse() {
    }

    public TransactionConfirmationResponse(Long id, String confirmationReference, ConfirmationStatus confirmationStatus, String transactionType, LocalDateTime confirmationDate, Long transactionId, String transactionReference) {
        this.id = id;
        this.confirmationReference = confirmationReference;
        this.confirmationStatus = confirmationStatus;
        this.transactionType = transactionType;
        this.confirmationDate = confirmationDate;
        this.transactionId = transactionId;
        this.transactionReference = transactionReference;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public Long getTransactionId() {
        return transactionId;
    }

    public void setTransactionId(Long transactionId) {
        this.transactionId = transactionId;
    }

    public String getTransactionReference() {
        return transactionReference;
    }

    public void setTransactionReference(String transactionReference) {
        this.transactionReference = transactionReference;
    }
}
