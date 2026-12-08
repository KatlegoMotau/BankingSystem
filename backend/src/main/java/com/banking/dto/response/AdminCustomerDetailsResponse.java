package com.banking.dto.response;

import java.time.LocalDate;
import java.util.List;

public class AdminCustomerDetailsResponse {

    private AppUserResponse user;
    private LocalDate createdDate;
    private boolean deleted;
    private List<AccountResponse> accounts;
    private List<TransactionResponse> transactions;

    public AdminCustomerDetailsResponse() {
    }

    public AdminCustomerDetailsResponse(AppUserResponse user, LocalDate createdDate, boolean deleted, List<AccountResponse> accounts, List<TransactionResponse> transactions) {
        this.user = user;
        this.createdDate = createdDate;
        this.deleted = deleted;
        this.accounts = accounts;
        this.transactions = transactions;
    }

    public AppUserResponse getUser() {
        return user;
    }

    public void setUser(AppUserResponse user) {
        this.user = user;
    }

    public LocalDate getCreatedDate() {
        return createdDate;
    }

    public void setCreatedDate(LocalDate createdDate) {
        this.createdDate = createdDate;
    }

    public boolean isDeleted() {
        return deleted;
    }

    public void setDeleted(boolean deleted) {
        this.deleted = deleted;
    }

    public List<AccountResponse> getAccounts() {
        return accounts;
    }

    public void setAccounts(List<AccountResponse> accounts) {
        this.accounts = accounts;
    }

    public List<TransactionResponse> getTransactions() {
        return transactions;
    }

    public void setTransactions(List<TransactionResponse> transactions) {
        this.transactions = transactions;
    }
}