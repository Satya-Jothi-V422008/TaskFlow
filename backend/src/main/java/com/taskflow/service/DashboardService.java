
package com.taskflow.service;

import com.taskflow.dto.DashboardResponse;
import com.taskflow.entity.User;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public DashboardService(
            TaskRepository taskRepository,
            UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getStats(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        Long userId = user.getId();

        long total = taskRepository.countByUser_Id(userId);

        long completed = taskRepository.countByUser_IdAndStatus(
                userId, "Completed");

        long inProgress = taskRepository.countByUser_IdAndStatus(
                userId, "In Progress");

        long pending = taskRepository.countByUser_IdAndStatus(
                userId, "Pending");

        return new DashboardResponse(
                total, completed, inProgress, pending);
    }
}
