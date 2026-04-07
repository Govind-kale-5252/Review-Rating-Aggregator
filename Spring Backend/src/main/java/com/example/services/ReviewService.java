package com.example.services;

import com.example.dto.AddReviewDTO;
import com.example.dto.AggregatedRatingDTO;
import com.example.dto.ReviewDTO;
import com.example.entities.Review;
import com.example.entities.Platform;
import com.example.entities.Product;
import com.example.repositories.ReviewRepository;
import com.example.repositories.UserRepository;
import com.example.repositories.PlatformRepository;
import com.example.repositories.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewService {
    
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final PlatformRepository platformRepository;
    private final ProductRepository productRepository;
    
    public ReviewDTO addReview(AddReviewDTO addReviewDTO) {
        Review review = new Review();
        review.setUserId(addReviewDTO.getUserId());
        
        // Set product entity
        Product product = productRepository.findById(addReviewDTO.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));
        review.setProduct(product);
        
        // Set platform entity
        Platform platform = platformRepository.findById(addReviewDTO.getPlatformId())
                .orElseThrow(() -> new RuntimeException("Platform not found"));
        review.setPlatform(platform);
        
        review.setRating(addReviewDTO.getRating());
        review.setReviewText(addReviewDTO.getReviewText());
        
        Review savedReview = reviewRepository.save(review);
        return convertToDTO(savedReview);
    }
    
    public List<ReviewDTO> getReviewsByPlatform(Long platformId) {
        return reviewRepository.findByPlatformId(platformId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    public List<ReviewDTO> getReviewsByProduct(Long productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    public List<ReviewDTO> getAllPublicReviews() {
        return reviewRepository.findAll().stream()
                .sorted((r1, r2) -> r2.getCreatedAt().compareTo(r1.getCreatedAt()))
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    public AggregatedRatingDTO getAggregatedRatingByPlatform(Long platformId) {
        List<Review> reviews = reviewRepository.findByPlatformId(platformId);
        Platform platform = platformRepository.findById(platformId)
                .orElseThrow(() -> new RuntimeException("Platform not found"));
        
        AggregatedRatingDTO dto = new AggregatedRatingDTO();
        dto.setPlatformName(platform.getName());
        dto.setTotalReviews((long) reviews.size());
        
        double avg = reviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);
        dto.setAverageRating(Math.round(avg * 10.0) / 10.0);
        
        dto.setFiveStarCount((int) reviews.stream().filter(r -> r.getRating() == 5).count());
        dto.setFourStarCount((int) reviews.stream().filter(r -> r.getRating() == 4).count());
        dto.setThreeStarCount((int) reviews.stream().filter(r -> r.getRating() == 3).count());
        dto.setTwoStarCount((int) reviews.stream().filter(r -> r.getRating() == 2).count());
        dto.setOneStarCount((int) reviews.stream().filter(r -> r.getRating() == 1).count());
        
        return dto;
    }
    
    private ReviewDTO convertToDTO(Review review) {
        ReviewDTO dto = new ReviewDTO();
        dto.setId(review.getId());
        dto.setRating(review.getRating());
        dto.setReviewText(review.getReviewText());
        
        // Get username
        userRepository.findById(review.getUserId()).ifPresent(user -> 
            dto.setUsername(user.getUsername())
        );
        
        // Get platform name from entity
        if (review.getPlatform() != null) {
            dto.setPlatformName(review.getPlatform().getName());
        }
        
        // Get product name from entity
        if (review.getProduct() != null) {
            dto.setProductName(review.getProduct().getName());
        }
        
        dto.setCreatedAt(review.getCreatedAt() != null ? review.getCreatedAt().toString() : "");
        
        return dto;
    }
}