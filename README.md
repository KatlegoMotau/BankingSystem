# Banking System

A full-stack banking application built with **Spring Boot** and **React**. The application allows customers to manage their bank accounts, deposit funds, transfer money, and view transaction history. It also provides an administrator dashboard for managing customers and monitoring banking activities.

---

## Features

### Customer Features

**1. User Registration and Login**
- Register a new customer account.
- Secure authentication using JWT.
- Role-based access for customers and administrators.

**2. Dashboard**
- View account summaries and banking information.
- Access account management and transaction features.

**3. Account Management**
- Create bank accounts.
- Support for Savings, Cheque, and Business account types.
- Manage up to three accounts per customer.
- Activate and deactivate accounts.
- View account balances.

**4. Deposit Funds**
- Select an account to deposit funds into.
- Enter a deposit amount and optional description.
- Automatically update the account balance.
- Record deposits in transaction history.

**5. Money Transfers**
- Transfer funds between accounts.
- Support for transaction confirmation and rejection.
- Track pending and completed transfers.

**6. Transaction History**
- View transactions associated with an account.
- Filter transactions by status.
- Search and sort transaction records.
- Distinguish between incoming and outgoing transactions.

**7. User Profile Management**
- View and update personal information.
- Change account password.
- Manage bank account activation status.

### Administrator Features

**1. Administrator Dashboard**
- View total registered customers.
- View active and deactivated customers.
- Monitor total bank accounts.
- Monitor total transactions.
- View pending, completed, and rejected transactions.
- View recent transaction activity.

**2. Customer Management**
- View registered customers.
- Search for customers.
- Activate and deactivate customer accounts.
- Soft-delete customers.
- Restore soft-deleted customers.

**3. Customer Details**
- View customer profile information.
- View associated bank accounts and balances.
- View customer transaction history.
- View account creation dates and account statuses.

---

## Technologies Used

### Backend
- Java 21
- Spring Boot 4.1.2
- Spring Security
- Spring Data JPA
- Hibernate
- Maven
- PostgreSQL
- JSON Web Tokens (JWT)

### Frontend
- React
- JavaScript
- Vite
- Tailwind CSS
- Axios
- React Router

### Development Tools
- IntelliJ IDEA
- WebStorm
- PostgreSQL / pgAdmin
- Postman
- Git and GitHub

---

## Project Structure

```text
BankingSystem/
│
├── backend/
│   └── src/
│       └── main/
│           ├── java/
│           │   └── com/banking/
│           │       ├── config/
│           │       ├── controller/
│           │       ├── dto/
│           │       ├── entity/
│           │       ├── enums/
│           │       ├── exception/
│           │       ├── repository/
│           │       ├── security/
│           │       └── service/
│           │
│           └── resources/
│
└── frontend/
    ├── public/
    └── src/
        ├── assets/
        ├── components/
        ├── pages/
        └── services/
```

---

## Getting Started

Follow these instructions to run the application locally.

### Prerequisites

Make sure you have installed:

- Java 21 or later
- Maven
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/KatlegoMotau/BankingSystem.git
```

Navigate into the project:

```bash
cd BankingSystem
```

### 2. Configure the Database

Create a PostgreSQL database named:

```sql
CREATE DATABASE bank_db;
```

Configure the database connection in the backend's `application.properties` file.

Example:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/bank_db
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

Replace the environment variables with your local PostgreSQL credentials.

**Important:** Do not commit database passwords, JWT secrets, or other sensitive configuration values to GitHub.

### 3. Run the Backend

Open a terminal and navigate to the backend directory:

```bash
cd backend
```

Run the Spring Boot application:

```bash
mvn spring-boot:run
```

The backend will be available at:

```text
http://localhost:8080
```

### 4. Run the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

---

## Authentication and Authorization

The application uses JWT-based authentication.

There are two user roles:

| Role | Description |
|---|---|
| `APP_USER` | Accesses customer banking functionality. |
| `ADMIN` | Accesses administrator functionality and customer management. |

After a successful login, users are redirected according to their assigned role:

- Customers are redirected to the customer dashboard.
- Administrators are redirected to the administrator dashboard.

Backend security rules protect restricted endpoints.

---

## Important Notes

- New public registrations create customer accounts with the `APP_USER` role.
- Administrator access must be configured separately.
- Deposits are recorded as completed transactions within the application. They do not represent actual external bank payments.
- Customer deletion uses soft deletion, allowing administrators to restore customers.
- Account and transaction operations are validated by the backend.

---

## Future Improvements

Potential improvements include:

- Integration with an external payment gateway.
- Email and SMS transaction notifications.
- Enhanced reporting and financial analytics.
- Additional account security features.
- Automated unit and integration testing.

---

## Author

**Katlego Motau**

GitHub: [KatlegoMotau](https://github.com/KatlegoMotau)

---

*This project was developed as a practical full-stack software development project, demonstrating backend development, frontend integration, database management, authentication, authorization, and REST API development.*
