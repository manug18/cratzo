package com.cratzo.backend.dto;

import com.cratzo.backend.entity.EmailType;
import com.cratzo.backend.entity.TrustLevel;

import java.time.LocalDateTime;

public record ClientMemberResponse(
        Long id,
        Long clientId,
        String clientName,
        String firstName,
        String lastName,
        String fullName,
        String email,
        String phone,
        String domain,
        String title,
        TrustLevel trustLevel,
        boolean needContact,
        LocalDateTime lastContactedAt,
        String notes,
        boolean emailSent,
        EmailType emailType,
        LocalDateTime emailSentAt,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
