package com.vsm.vsm.controller;
 
import com.vsm.vsm.dto.StateRequest;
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
 
@RestController
@RequestMapping("/api/apps")
public class StateController {
 
    private final AppRepository appRepository;
    private final StateRepository stateRepository;
    private final StageRepository stageRepository;
 
    public StateController(AppRepository appRepository,
                           StateRepository stateRepository,
                           StageRepository stageRepository) {
        this.appRepository = appRepository;
        this.stateRepository = stateRepository;
        this.stageRepository = stageRepository;
    }
 
    @GetMapping("/{appId}/states")
    public ResponseEntity<List<State>> getStatesForApp(@PathVariable String appId) {
        return appRepository.findById(appId)
                .map(app -> {
                    List<State> states = stateRepository.findByAppOrderByStateOrderAsc(app);
                    return ResponseEntity.ok(states);
                })
                .orElse(ResponseEntity.notFound().build());
    }
 
    @PostMapping("/{appId}/states")
    public ResponseEntity<?> createState(
            @PathVariable String appId,
            @Valid @RequestBody StateRequest request
    ) {
        App app = appRepository.findById(appId).orElse(null);
        if (app == null) {
            return ResponseEntity.badRequest().body("Invalid app id");
        }
 
        long count = stateRepository.countByApp(app);
 
        State state = new State();
        state.setApp(app);
        state.setName(request.getName());
        // type still exists but we don't use it in UI: mark all as FUTURE
        state.setType("FUTURE");
        state.setStateOrder((int) count);
 
        State saved = stateRepository.save(state);
        return ResponseEntity.ok(saved);
    }
 
    // NEW: delete state + its stages
    @DeleteMapping("/{appId}/states/{stateId}")
    public ResponseEntity<Void> deleteState(
            @PathVariable String appId,
            @PathVariable String stateId
    ) {
        App app = appRepository.findById(appId).orElse(null);
        if (app == null) {
          return ResponseEntity.notFound().build();
        }
 
        State state = stateRepository.findById(stateId).orElse(null);
        if (state == null || !state.getApp().getId().equals(app.getId())) {
            return ResponseEntity.notFound().build();
        }
 
        List<Stage> stages = stageRepository.findByState(state);
        stageRepository.deleteAll(stages);
        stateRepository.delete(state);
 
        return ResponseEntity.noContent().build();
    }
}

