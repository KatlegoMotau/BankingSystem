package com.banking.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
                // Disables CSRF for this API while testing with Postman
                .csrf(AbstractHttpConfigurer::disable)

                // Configures endpoint access
                .authorizeHttpRequests(auth -> auth

                        // Allow all requests temporarily for testing
                        .anyRequest().permitAll()
                );

        return http.build();
    }
}
