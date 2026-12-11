
package com.taskflow.dto;

import com.taskflow.entity.Project;
import java.time.LocalDateTime;

public class ProjectResponse {

    private Long id;
    private String name;
    private String description;
    private String status;
    private Integer progress;
    private LocalDateTime createdAt;

    public ProjectResponse() {
    }

    public ProjectResponse(Project project) {
        this.id = project.getId();
        this.name = project.getName();
        this.description = project.getDescription();
        this.status = project.getStatus();
        this.progress = project.getProgress();
        this.createdAt = project.getCreatedAt();
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getStatus() { return status; }
    public Integer getProgress() { return progress; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
