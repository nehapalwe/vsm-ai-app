package com.vsm.vsm.entity;
 
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
 
import java.util.UUID;
 
@Entity
@Table(name = "stages")
public class Stage {
 
    @Id
    @Column(name = "id", length = 50)
    private String id; // UUID string
 
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "app_id", nullable = false)
    @JsonIgnore
    private App app;
 
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "state_id")
    @JsonIgnore
    private State state;
 
    @Column(nullable = false, length = 150)
    private String name;
 
    @Column(name = "order_index", nullable = false)
    private int orderIndex;   // corresponds to "order" in TS
 
    @Column(name = "wait_time", nullable = false)
    private int waitTime;     // minutes
 
    @Column(name = "stage_time", nullable = false)
    private int stageTime;    // minutes
 
    @Column(columnDefinition = "TEXT")
    private String people;
 
    @Column(columnDefinition = "TEXT")
    private String process;
 
    @Column(columnDefinition = "TEXT")
    private String technology;
 
    @Column(columnDefinition = "TEXT")
    private String observation;
 
    @Column(name = "reject_percent", nullable = false)
    private int rejectPercent;   // % reject
 
    @Column(name = "occurrences", nullable = false)
    private int occurrences = 1; // number of occurrences of this stage (default 1)
 
    @PrePersist
    public void prePersist() {
        if (this.id == null || this.id.isEmpty()) {
            this.id = UUID.randomUUID().toString();
        }
    }
 
    public Stage() {
    }
 
    // ===== getters & setters =====
 
    public String getId() {
        return id;
    }
 
    public void setId(String id) {
        this.id = id;
    }
 
    public App getApp() {
        return app;
    }
 
    public void setApp(App app) {
        this.app = app;
    }
 
    public State getState() {
        return state;
    }
 
    public void setState(State state) {
        this.state = state;
    }
 
    @Transient
    @JsonProperty("stateId")
    public String getStateId() {
        return state != null ? state.getId() : null;
    }
 
    // ---- NAME getter/setter (added) ----
    public String getName() {
        return name;
    }
 
    public void setName(String name) {
        this.name = name;
    }
 
    // ---- other getters/setters ----
    public int getOrderIndex() {
        return orderIndex;
    }
 
    public void setOrderIndex(int orderIndex) {
        this.orderIndex = orderIndex;
    }
 
    public int getWaitTime() {
        return waitTime;
    }
 
    public void setWaitTime(int waitTime) {
        this.waitTime = waitTime;
    }
 
    public int getStageTime() {
        return stageTime;
    }
 
    public void setStageTime(int stageTime) {
        this.stageTime = stageTime;
    }
 
    public String getPeople() {
        return people;
    }
 
    public void setPeople(String people) {
        this.people = people;
    }
 
    public String getProcess() {
        return process;
    }
 
    public void setProcess(String process) {
        this.process = process;
    }
 
    public String getTechnology() {
        return technology;
    }
 
    public void setTechnology(String technology) {
        this.technology = technology;
    }
 
    public String getObservation() {
        return observation;
    }
 
    public void setObservation(String observation) {
        this.observation = observation;
    }
 
    public int getRejectPercent() {
        return rejectPercent;
    }
 
    public void setRejectPercent(int rejectPercent) {
        this.rejectPercent = rejectPercent;
    }
 
    public int getOccurrences() {
        return occurrences;
    }
 
    public void setOccurrences(int occurrences) {
        this.occurrences = occurrences;
    }
}
 