
package com.taskflow.service;

import com.taskflow.dto.ProjectRequest;
import com.taskflow.dto.ProjectResponse;
import com.taskflow.entity.Project;
import com.taskflow.entity.User;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.repository.ProjectRepository;
import com.taskflow.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public ProjectService(
            ProjectRepository projectRepository,
            UserRepository userRepository) {
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> getAllProjects(String email) {
        User user = getUser(email);

        return projectRepository.findAllByUser_Id(user.getId())
                .stream()
                .map(ProjectResponse::new)
                .toList();
    }

    @Transactional
    public ProjectResponse createProject(
            ProjectRequest request, String email) {
        User user = getUser(email);

        Project project = new Project();
        project.setName(request.getName().trim());
        project.setDescription(request.getDescription());
        project.setStatus(request.getStatus());
        project.setProgress(
                request.getProgress() == null ? 0 : request.getProgress());
        project.setUser(user);

        return new ProjectResponse(projectRepository.save(project));
    }

    @Transactional
    public ProjectResponse updateProject(
            Long projectId, ProjectRequest request, String email) {
        User user = getUser(email);

        Project project = projectRepository
                .findByIdAndUser_Id(projectId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Project not found"));

        project.setName(request.getName().trim());
        project.setDescription(request.getDescription());
        project.setStatus(request.getStatus());
        project.setProgress(
                request.getProgress() == null ? 0 : request.getProgress());

        return new ProjectResponse(projectRepository.save(project));
    }

    @Transactional
    public void deleteProject(Long projectId, String email) {
        User user = getUser(email);

        Project project = projectRepository
                .findByIdAndUser_Id(projectId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Project not found"));

        projectRepository.delete(project);
    }
}
