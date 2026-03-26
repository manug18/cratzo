package com.cratzo.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record BulkEmailRequest(
        @NotEmpty List<Long> memberIds,
        @NotBlank String subject,
        @NotBlank String body
) {}
