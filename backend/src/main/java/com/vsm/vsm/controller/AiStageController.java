package com.vsm.vsm.controller;

import com.vsm.vsm.dto.AiStageRequest;
import com.vsm.vsm.entity.Stage;
import com.vsm.vsm.service.OpenAIService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AiStageController {

    private final OpenAIService openAIService;

    public AiStageController(OpenAIService openAIService) {
        this.openAIService = openAIService;
    }

    @PostMapping("/generate-stages")
    public ResponseEntity<List<Stage>> generateStages(@RequestBody AiStageRequest req) {
        try {
            List<Stage> stages = openAIService.generateStages(req.getProjectDescription(), req.getDesiredStageCount());
            return ResponseEntity.ok(stages);
        } catch (Exception ex) {
            return ResponseEntity.status(500).body(null);
        }
    }
}
