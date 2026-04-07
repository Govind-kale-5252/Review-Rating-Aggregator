package com.example.controllers;

import com.example.dto.PlatformDTO;
import com.example.services.PlatformService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/platforms")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class PlatformController {
    
    private final PlatformService platformService;
    
    @GetMapping
    public ResponseEntity<List<PlatformDTO>> getAllPlatforms() {
        return ResponseEntity.ok(platformService.getAllPlatforms());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<PlatformDTO> getPlatformById(@PathVariable Long id) {
        return ResponseEntity.ok(platformService.getPlatformById(id));
    }
    
    @GetMapping("/name/{name}")
    public ResponseEntity<PlatformDTO> getPlatformByName(@PathVariable String name) {
        return ResponseEntity.ok(platformService.getPlatformByName(name));
    }
}