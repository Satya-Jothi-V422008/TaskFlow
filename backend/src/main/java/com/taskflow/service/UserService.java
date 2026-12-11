
package com.taskflow.service;

import com.taskflow.dto.PasswordChangeRequest;
import com.taskflow.dto.ProfileUpdateRequest;
import com.taskflow.dto.UserResponse;
import com.taskflow.entity.User;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found"));
    }

    @Transactional(readOnly = true)
    public UserResponse getProfile(String email) {
        return new UserResponse(getUser(email));
    }

    @Transactional
    public UserResponse updateProfile(
            ProfileUpdateRequest request, String email) {

        User user = getUser(email);
        String newEmail = request.getEmail().trim().toLowerCase();

        if (!user.getEmail().equals(newEmail)
                && userRepository.existsByEmail(newEmail)) {
            throw new IllegalArgumentException(
                    "This email is already registered.");
        }

        user.setName(request.getName().trim());
        user.setEmail(newEmail);

        return new UserResponse(userRepository.save(user));
    }

    @Transactional
    public void changePassword(
            PasswordChangeRequest request, String email) {

        User user = getUser(email);

        if (!passwordEncoder.matches(
                request.getCurrentPassword(), user.getPassword())) {
            throw new IllegalArgumentException(
                    "Current password is incorrect.");
        }

        user.setPassword(
                passwordEncoder.encode(request.getNewPassword()));

        userRepository.save(user);
    }
}
