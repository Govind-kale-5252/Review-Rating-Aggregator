package com.example.services;

import com.example.dto.PlatformDTO;
import com.example.entities.Platform;
import com.example.repositories.PlatformRepository;
import com.example.repositories.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlatformService {
    
    private final PlatformRepository platformRepository;
    private final ReviewRepository reviewRepository;
    
    public List<PlatformDTO> getAllPlatforms() {
        return platformRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    public PlatformDTO getPlatformById(Long id) {
        Platform platform = platformRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Platform not found"));
        return convertToDTO(platform);
    }
    
    public PlatformDTO getPlatformByName(String name) {
        Platform platform = platformRepository.findByName(name)
                .orElseThrow(() -> new RuntimeException("Platform not found"));
        return convertToDTO(platform);
    }
    
    private PlatformDTO convertToDTO(Platform platform) {
        PlatformDTO dto = new PlatformDTO();
        dto.setId(platform.getId());
        dto.setName(platform.getName());
        dto.setLogoUrl(platform.getLogoUrl());
        
        Double avgRating = reviewRepository.getAverageRatingByPlatform(platform.getId());
        dto.setAverageRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0);
        
        Long totalReviews = reviewRepository.getReviewCountByPlatform(platform.getId());
        dto.setTotalReviews(totalReviews != null ? totalReviews : 0L);
        
        return dto;
    }
}