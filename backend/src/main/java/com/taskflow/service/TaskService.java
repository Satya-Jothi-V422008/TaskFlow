
package com.taskflow.service;

import com.taskflow.dto.TaskRequest;
import com.taskflow.dto.TaskResponse;
import com.taskflow.entity.Task;
import com.taskflow.entity.User;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(
            TaskRepository taskRepository,
            UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getAllTasks(String email) {
        User user = getUser(email);

        return taskRepository.findAllByUser_Id(user.getId())
                .stream()
                .map(TaskResponse::new)
                .toList();
    }

    @Transactional
    public TaskResponse createTask(TaskRequest request, String email) {
        User user = getUser(email);

        Task task = new Task();
        task.setName(request.getName().trim());
        task.setPriority(request.getPriority());
        task.setDueDate(request.getDueDate());
        task.setStatus(request.getStatus());
        task.setUser(user);

        return new TaskResponse(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse updateTask(
            Long taskId, TaskRequest request, String email) {
        User user = getUser(email);

        Task task = taskRepository
                .findByIdAndUser_Id(taskId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Task not found"));

        task.setName(request.getName().trim());
        task.setPriority(request.getPriority());
        task.setDueDate(request.getDueDate());
        task.setStatus(request.getStatus());

        return new TaskResponse(taskRepository.save(task));
    }

    @Transactional
    public void deleteTask(Long taskId, String email) {
        User user = getUser(email);

        Task task = taskRepository
                .findByIdAndUser_Id(taskId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Task not found"));

        taskRepository.delete(task);
    }
}
