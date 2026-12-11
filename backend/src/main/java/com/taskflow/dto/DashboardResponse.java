
package com.taskflow.dto;

public class DashboardResponse {

    private long totalTasks;
    private long completedTasks;
    private long inProgressTasks;
    private long pendingTasks;
    private double progressPercentage;

    public DashboardResponse() {
    }

    public DashboardResponse(long totalTasks, long completedTasks,
                             long inProgressTasks, long pendingTasks) {
        this.totalTasks = totalTasks;
        this.completedTasks = completedTasks;
        this.inProgressTasks = inProgressTasks;
        this.pendingTasks = pendingTasks;

        this.progressPercentage = totalTasks == 0
                ? 0
                : (completedTasks * 100.0) / totalTasks;
    }

    public long getTotalTasks() { return totalTasks; }
    public long getCompletedTasks() { return completedTasks; }
    public long getInProgressTasks() { return inProgressTasks; }
    public long getPendingTasks() { return pendingTasks; }
    public double getProgressPercentage() { return progressPercentage; }
}
