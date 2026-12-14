package com.example.productfeedback.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record FeatureWriteRequest(
        @Size(max = 255) String title,
        @Size(max = 2000) String description,
        @Size(max = 255) String category,
        @Size(max = 30) String priority,
        @Size(max = 30) String status,
        @Positive Long companyId,
        LocalDate targetDate,
        @Min(0) @Max(100) Integer progress
) {}
