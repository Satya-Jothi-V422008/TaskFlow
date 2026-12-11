
package com.taskflow.controller;

import com.taskflow.dto.ApiResponse;
import com.taskflow.dto.PasswordChangeRequest;
import com.taskflow.dto.ProfileUpdateRequest;
import com.taskflow.dto.UserResponse;
import com.taskflow.service.UserService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public ResponseEntity<UserResponse> getProfile(
            Authentication authentication) {

        UserResponse response =
                userService.getProfile(authentication.getName());

        return ResponseEntity.ok(response);
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(
            @Valid @RequestBody ProfileUpdateRequest request,
            Authentication authentication) {

        UserResponse response = userService.updateProfile(
                request, authentication.getName());

        return ResponseEntity.ok(response);
    }

    @PutMapping("/password")
    public ResponseEntity<ApiResponse> changePassword(
            @Valid @RequestBody PasswordChangeRequest request,
            Authentication authentication) {

        userService.changePassword(
                request, authentication.getName());

        return ResponseEntity.ok(
                new ApiResponse("Password changed successfully", true));
    }
}
