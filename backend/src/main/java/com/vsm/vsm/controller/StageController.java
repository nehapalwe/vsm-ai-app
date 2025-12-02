package com.vsm.vsm.controller;
 
import com.vsm.vsm.dto.StageRequest;
import com.vsm.vsm.entity.App;
import com.vsm.vsm.entity.Stage;
import com.vsm.vsm.entity.State;
import com.vsm.vsm.repository.AppRepository;
import com.vsm.vsm.repository.StageRepository;
import com.vsm.vsm.repository.StateRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
 
import java.util.List;
import java.util.Map;
 
@RestController
@RequestMapping("/api")
public class StageController {
 
    private final AppRepository appRepository;
    private final StageRepository stageRepository;
    private final StateRepository stateRepository;
 
    public StageController(AppRepository appRepository,
                           StageRepository stageRepository,
                           StateRepository stateRepository) {
        this.appRepository = appRepository;
        this.stageRepository = stageRepository;
        this.stateRepository = stateRepository;
    }
 
    // Get all stages for a given app
    @GetMapping("/apps/{appId}/stages")
    public ResponseEntity<List<Stage>> getStagesForApp(@PathVariable String appId) {
        return appRepository.findById(appId)
                .map(app -> {
                    List<Stage> stages = stageRepository.findByAppOrderByOrderIndexAsc(app);
                    return ResponseEntity.ok(stages);
                })
                .orElse(ResponseEntity.notFound().build());
    }
 
    // Create new stage
    @PostMapping("/stages")
    public ResponseEntity<Stage> createStage(@Valid @RequestBody StageRequest request) {
        App app = appRepository.findById(request.getAppId())
                .orElse(null);
 
        if (app == null) {
            return ResponseEntity.badRequest().build();
        }
 
        State state = stateRepository.findById(request.getStateId()).orElse(null);
        if (state == null || !state.getApp().getId().equals(app.getId())) {
            return ResponseEntity.badRequest().build();
        }
 
        Stage stage = new Stage();
        stage.setApp(app);
        stage.setState(state);
        stage.setName(request.getName());
        stage.setOrderIndex(request.getOrderIndex());
        stage.setWaitTime(request.getWaitTime());
        stage.setStageTime(request.getStageTime());
        stage.setPeople(request.getPeople());
        stage.setProcess(request.getProcess());
        stage.setTechnology(request.getTechnology());
        stage.setObservation(request.getObservation());
        stage.setRejectPercent(request.getRejectPercent() != null ? request.getRejectPercent() : 0);
        stage.setOccurrences(request.getOccurrences() != null ? request.getOccurrences() : 1);
 
        Stage saved = stageRepository.save(stage);
        return ResponseEntity.ok(saved);
    }
 
    // Update stage
    @PutMapping("/stages/{id}")
    public ResponseEntity<Stage> updateStage(
            @PathVariable String id,
            @RequestBody Map<String, Object> updates) {
 
        return stageRepository.findById(id)
                .map(existing -> {
                    if (updates.containsKey("name"))
                        existing.setName((String) updates.get("name"));
 
                    if (updates.containsKey("orderIndex"))
                        existing.setOrderIndex(((Number) updates.get("orderIndex")).intValue());
 
                    if (updates.containsKey("waitTime"))
                        existing.setWaitTime(((Number) updates.get("waitTime")).intValue());
 
                    if (updates.containsKey("stageTime"))
                        existing.setStageTime(((Number) updates.get("stageTime")).intValue());
 
                    if (updates.containsKey("people"))
                        existing.setPeople((String) updates.get("people"));
 
                    if (updates.containsKey("process"))
                        existing.setProcess((String) updates.get("process"));
 
                    if (updates.containsKey("technology"))
                        existing.setTechnology((String) updates.get("technology"));
 
                    if (updates.containsKey("observation"))
                        existing.setObservation((String) updates.get("observation"));
 
                    if (updates.containsKey("rejectPercent"))
                        existing.setRejectPercent(((Number) updates.get("rejectPercent")).intValue());
 
                    if (updates.containsKey("occurrences"))
                        existing.setOccurrences(((Number) updates.get("occurrences")).intValue());
 
                    Stage saved = stageRepository.save(existing);
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }
 
    // Delete stage
    @DeleteMapping("/stages/{id}")
    public ResponseEntity<Void> deleteStage(@PathVariable String id) {
        if (!stageRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        stageRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
 