package com.example.repositories;

import com.example.entities.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    
    // Fixed: Use platform.id instead of platformId
    List<Review> findByPlatformIdOrderByCreatedAtDesc(Long platformId);
    
    // Fixed: Use product.id instead of productId
    List<Review> findByProductIdOrderByCreatedAtDesc(Long productId);
    
    List<Review> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    // Fixed: Use platform.id in JPQL query
    @Query("SELECT r FROM Review r WHERE r.platform.id = :platformId")
    List<Review> findByPlatformId(@Param("platformId") Long platformId);
    
    // Fixed: Use platform.id in JPQL query for average rating
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.platform.id = :platformId")
    Double getAverageRatingByPlatform(@Param("platformId") Long platformId);
    
    // Fixed: Use platform.id in JPQL query for count
    @Query("SELECT COUNT(r) FROM Review r WHERE r.platform.id = :platformId")
    Long getReviewCountByPlatform(@Param("platformId") Long platformId);
}