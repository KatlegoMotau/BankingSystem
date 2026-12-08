package com.banking.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                // Enable CORS using CorsConfig.
                .cors(Customizer.withDefaults())

                // Disable CSRF for this stateless API.
                .csrf(AbstractHttpConfigurer::disable)

                // Do not create HTTP sessions.
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // Return 401 when authentication is missing or invalid.
                .exceptionHandling(exception -> exception
                        .authenticationEntryPoint(
                                new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))

                // Configure endpoint access.
                .authorizeHttpRequests(auth -> auth

                        // Allow browser preflight requests.
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Allow registration and login.
                        .requestMatchers(
                                "/api/users/register",
                                "/api/auth/login"
                        ).permitAll()

                        // Allow authenticated users to access their own profile.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/users/me"
                        ).authenticated()

                        // Allow authenticated users to update their own profile.
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/users/me"
                        ).authenticated()

                        // Allow authenticated users to change their own password.
                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/api/users/me/change-password"
                        ).authenticated()

                        // Only administrators can retrieve all users.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/users",
                                "/api/users/"
                        ).hasRole("ADMIN")

                        // Only administrators can retrieve users by identity number.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/users/identity/**"
                        ).hasRole("ADMIN")

                        // Only administrators can retrieve a specific user.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/users/*"
                        ).hasRole("ADMIN")

                        // Only administrators can deactivate users.
                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/api/users/*/deactivate"
                        ).hasRole("ADMIN")

                        // Only administrators can activate users.
                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/api/users/*/activate"
                        ).hasRole("ADMIN")

                        // Only administrators can retrieve all accounts.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/accounts",
                                "/api/accounts/"
                        ).hasRole("ADMIN")

                        // Only administrators can retrieve all transactions.
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/transactions",
                                "/api/transactions/"
                        ).hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/users/deleted"
                        ).hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/api/users/*/soft-delete"
                        ).hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/users/*/details"
                        ).hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/api/users/*/restore"
                        ).hasRole("ADMIN")

                        // All remaining endpoints require authentication.
                        .anyRequest().authenticated()
                )

                // Run the JWT filter before Spring's username/password filter.
                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
