package com.vsm.vsm.controller;

import com.vsm.vsm.dto.AppRequest;

import com.vsm.vsm.entity.App;
import com.vsm.vsm.repository.AppRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/apps")
public class AppController {

    private final AppRepository appRepository;

    public AppController(AppRepository appRepository) {
        this.appRepository = appRepository;
    }

    @GetMapping
    public List<App> getAllApps() {
        return appRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<App> getAppById(@PathVariable String id) {
        return appRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<App> createApp(@Valid @RequestBody AppRequest request) {
        App app = new App(request.getName(), request.getDescription());
        App saved = appRepository.save(app);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteApp(@PathVariable String id) {
        if (!appRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        appRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<App> updateApp(
            @PathVariable String id,          // 👈 String, not UUID
            @RequestBody App updated
    ) {
        return appRepository.findById(id)     // 👈 pass String id
                .map(existing -> {
                    if (updated.getName() != null) {
                        existing.setName(updated.getName());
                    }
                    if (updated.getDescription() != null) {
                        existing.setDescription(updated.getDescription());
                    }
                    // Do NOT change createdAt
                    App saved = appRepository.save(existing);
                    return ResponseEntity.ok(saved);
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }


}
