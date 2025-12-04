package com.vsm.vsm.dto;

public class AiStageRequest {
    private String appId;
    private String projectDescription;
    private Integer desiredStageCount;

    public String getAppId() { return appId; }
    public void setAppId(String appId) { this.appId = appId; }
    public String getProjectDescription() { return projectDescription; }
    public void setProjectDescription(String projectDescription) { this.projectDescription = projectDescription; }
    public Integer getDesiredStageCount() { return desiredStageCount; }
    public void setDesiredStageCount(Integer desiredStageCount) { this.desiredStageCount = desiredStageCount; }
}
