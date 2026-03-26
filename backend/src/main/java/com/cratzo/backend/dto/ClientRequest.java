package com.cratzo.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record ClientRequest(
        @NotBlank String name,
        String industry,
        String website,
        String phone,
        String address,
        String description
) {}
