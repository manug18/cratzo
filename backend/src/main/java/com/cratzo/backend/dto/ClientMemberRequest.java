package com.cratzo.backend.dto;

import com.cratzo.backend.entity.EmailType;
import com.cratzo.backend.entity.TrustLevel;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record ClientMemberRequest(
        @NotNull Long clientId,
        @NotBlank String firstName,
        @NotBlank String lastName,
        @Email @NotBlank String email,
        String phone,
        String domain,
        String title,
        TrustLevel trustLevel,
        boolean needContact,
        LocalDateTime lastContactedAt,
        String notes,
        boolean emailSent,
        EmailType emailType,
        LocalDateTime emailSentAt
) {}
