package com.banking.config;

import com.banking.entity.AppUser;
import com.banking.repository.AppUserRepository;
import com.banking.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final AppUserRepository appUserRepository;

    public JwtAuthenticationFilter(JwtService jwtService, AppUserRepository appUserRepository) {

        this.jwtService = jwtService;
        this.appUserRepository = appUserRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        // Read the Authorization header.
        String authorizationHeader = request.getHeader("Authorization");
        System.out.println("Authorization header: " + (authorizationHeader != null));

        // Continue if there is no Bearer token.
        if(authorizationHeader == null || !authorizationHeader.startsWith("Bearer "))
        {
            filterChain.doFilter(request, response);
            return;
        }

        // Extract the token after "Bearer ".
        String token = authorizationHeader.substring(7);
        System.out.println("Bearer token received.");
        System.out.println("Token valid: " + jwtService.isTokenValid(token));

        // Validate the token before trusting its contents.
        if(jwtService.isTokenValid(token) && SecurityContextHolder.getContext().getAuthentication() == null)
        {
            // Extract the email stored in the token.
            String email = jwtService.extractEmail(token);
            System.out.println("JWT email: " + email);

            // Find the corresponding user.
            AppUser appUser = appUserRepository.findByEmail(email).orElse(null);
            System.out.println("User found: " + (appUser != null));

            // Only authenticate active, non-deleted users.
            if(appUser != null && appUser.isActive() && !appUser.isDeleted())
            {
                // Assign the user's role as a Spring Security authority.
                String authority = "ROLE_" + appUser.getRole().name();
                System.out.println("User authenticated with role: " + appUser.getRole());

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(email, null,
                                List.of(new SimpleGrantedAuthority(authority)));

                // Attach request details to the authentication.
                authentication.setDetails(
                        new WebAuthenticationDetailsSource()
                                .buildDetails(request)
                );

                // Store the authenticated user in Spring Security.
                SecurityContextHolder.getContext().setAuthentication(authentication);
            }
        }

        // Continue processing the request.
        filterChain.doFilter(request, response);
    }
}
