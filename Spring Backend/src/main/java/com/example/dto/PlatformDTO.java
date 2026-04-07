package com.example.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PlatformDTO {
    private Long id;
    private String name;
    private String logoUrl;
    private Double averageRating;
    private Long totalReviews;
}