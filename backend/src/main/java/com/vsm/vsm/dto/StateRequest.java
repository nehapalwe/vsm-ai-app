package com.vsm.vsm.dto;
 
import jakarta.validation.constraints.NotBlank;
 
public class StateRequest {
 
    // optional
    private String name;
 
    public StateRequest() {}
 
 
    public String getName() {
        return name;
    }
 
    public void setName(String name) {
        this.name = name;
    }
}