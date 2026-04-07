package com.example.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReviewDTO {
    private Long id;
    private String username;
    private String platformName;
    private String productName;
    private Integer rating;
    private String reviewText;
    private String createdAt;
}