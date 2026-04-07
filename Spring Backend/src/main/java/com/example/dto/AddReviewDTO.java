package com.example.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddReviewDTO {
    private Long userId;
    private Long productId;
    private Long platformId;
    private Integer rating;
    private String reviewText;
}