package com.vsm.vsm.entity;
 
import jakarta.persistence.*;
import java.util.UUID;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "states")
public class State {
 
    @Id
    @Column(length = 50)
    private String id;
 
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "app_id", nullable = false)
    @JsonIgnore
    private App app;
 
    @Column(length = 150)
    private String name;  // optional
 
    @Column(name = "type", length = 20, nullable = false)
    private String type;  // "CURRENT" or "FUTURE"
 
    @Column(name = "state_order", nullable = false)
    private int stateOrder;
 
    @PrePersist
    public void prePersist() {
        if (this.id == null || this.id.isEmpty()) {
            this.id = UUID.randomUUID().toString();
        }
    }
 
    public State() {}
 
    // ----- getters & setters -----
 
    public String getId() {
        return id;
    }
 
    public void setId(String id) { this.id = id; }
 
    public App getApp() { return app; }
 
    public void setApp(App app) { this.app = app; }
 
    public String getName() { return name; }
 
    public void setName(String name) { this.name = name; }
 
    public String getType() { return type; }
 
    public void setType(String type) { this.type = type; }
 
    public int getStateOrder() { return stateOrder; }
 
    public void setStateOrder(int stateOrder) { this.stateOrder = stateOrder; }
    
    @Transient
	@JsonProperty("appId")
	public String getAppId() {
		return app != null ? app.getId():null;
	}
}