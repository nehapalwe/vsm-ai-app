package com.vsm.vsm.dto;
 
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
 
public class StageRequest {
 
    @NotBlank
    private String appId;
 
    @NotBlank
    private String stateId;
 
    @NotBlank
    private String name;
 
    @NotNull
    @Min(0)
    private Integer orderIndex;
 
    @NotNull
    @Min(0)
    private Integer waitTime;
 
    @NotNull
    @Min(0)
    private Integer stageTime;
 
    private String people;
    private String process;
    private String technology;
    private String observation;
 
    @Min(0)
    private Integer rejectPercent;  // optional
 
    @Min(1)
    private Integer occurrences;    // new: occurrences, minimum 1
 
    public StageRequest() {
    }
 
    public String getAppId() {
        return appId;
    }
 
    public void setAppId(String appId) {
        this.appId = appId;
    }
 
    public String getStateId() {
        return stateId;
    }
 
    public void setStateId(String stateId) {
        this.stateId = stateId;
    }
 
    public String getName() {
        return name;
    }
 
    public void setName(String name) {
        this.name = name;
    }
 
    public Integer getOrderIndex() {
        return orderIndex;
    }
 
    public void setOrderIndex(Integer orderIndex) {
        this.orderIndex = orderIndex;
    }
 
    public Integer getWaitTime() {
        return waitTime;
    }
 
    public void setWaitTime(Integer waitTime) {
        this.waitTime = waitTime;
    }
 
    public Integer getStageTime() {
        return stageTime;
    }
 
    public void setStageTime(Integer stageTime) {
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
 
    public Integer getRejectPercent() {
        return rejectPercent;
    }
 
    public void setRejectPercent(Integer rejectPercent) {
        this.rejectPercent = rejectPercent;
    }
 
    public Integer getOccurrences() {
        return occurrences;
    }
 
    public void setOccurrences(Integer occurrences) {
        this.occurrences = occurrences;
    }
}
 