package com.example.controllers;

import com.example.dto.AddReviewDTO;
import com.example.dto.AggregatedRatingDTO;
import com.example.dto.ReviewDTO;
import com.example.services.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ReviewController {
    
    private final ReviewService reviewService;
    
    @PostMapping
    public ResponseEntity<ReviewDTO> addReview(@RequestBody AddReviewDTO addReviewDTO) {
        ReviewDTO review = reviewService.addReview(addReviewDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(review);
    }
    
    @GetMapping("/platform/{platformId}")
    public ResponseEntity<List<ReviewDTO>> getReviewsByPlatform(@PathVariable Long platformId) {
        return ResponseEntity.ok(reviewService.getReviewsByPlatform(platformId));
    }
    
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ReviewDTO>> getReviewsByProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.getReviewsByProduct(productId));
    }
    
    @GetMapping("/public")
    public ResponseEntity<List<ReviewDTO>> getPublicReviews() {
        return ResponseEntity.ok(reviewService.getAllPublicReviews());
    }
    
    @GetMapping("/aggregate/platform/{platformId}")
    public ResponseEntity<AggregatedRatingDTO> getAggregatedRating(@PathVariable Long platformId) {
        return ResponseEntity.ok(reviewService.getAggregatedRatingByPlatform(platformId));
    }
}