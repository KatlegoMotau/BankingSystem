package com.banking.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey secretKey;
    private final long expiration;

    public JwtService(@Value("${app.jwt.secret}") String secret, @Value("${app.jwt.expiration}") long expiration) {

        // Convert the configured secret into a signing key.
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));

        this.expiration = expiration;
    }

    // Generate a JWT for an authenticated user.
    public String generateToken(String email) {

        Date issuedAt = new Date();

        Date expirationDate = new Date(issuedAt.getTime() + expiration);

        return Jwts.builder()
                .subject(email)
                .issuedAt(issuedAt)
                .expiration(expirationDate)
                .signWith(secretKey)
                .compact();
    }

    // Extract the email from a JWT.
    public String extractEmail(String token) {

        return extractClaims(token).getSubject();
    }

    // Check whether a JWT is valid and has not expired.
    public boolean isTokenValid(String token) {

        try
        {
            extractClaims(token);
            return true;

        }
        catch(JwtException | IllegalArgumentException exception)
        {
            return false;
        }
    }

    // Parse the JWT and verify its signature.
    private Claims extractClaims(String token) {

        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
