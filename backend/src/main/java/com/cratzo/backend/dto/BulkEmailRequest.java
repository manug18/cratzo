package com.cratzo.backend.dto;

import com.cratzo.backend.entity.EmailType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record BulkEmailRequest(
        @NotEmpty List<Long> memberIds,
        @NotBlank String subject,
        @NotBlank String body,
        @NotNull EmailType emailType
) {}
