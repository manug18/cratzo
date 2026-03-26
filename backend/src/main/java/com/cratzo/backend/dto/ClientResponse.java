package com.cratzo.backend.dto;

import java.time.LocalDateTime;

public record ClientResponse(
        Long id,
        String name,
        String industry,
        String website,
        String phone,
        String address,
        String description,
        int memberCount,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
