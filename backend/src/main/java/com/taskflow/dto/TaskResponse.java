
package com.taskflow.dto;

import com.taskflow.entity.Task;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class TaskResponse {

    private Long id;
    private String name;
    private String priority;
    private LocalDate dueDate;
    private String status;
    private LocalDateTime createdAt;

    public TaskResponse() {
    }

    public TaskResponse(Task task) {
        this.id = task.getId();
        this.name = task.getName();
        this.priority = task.getPriority();
        this.dueDate = task.getDueDate();
        this.status = task.getStatus();
        this.createdAt = task.getCreatedAt();
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getPriority() { return priority; }
    public LocalDate getDueDate() { return dueDate; }
    public String getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
