package com.enterprise.aikb.dto;

import com.enterprise.aikb.entity.User;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.stream.Collectors;

public record UserDTO(
    Long id,
    String username,
    String email,
    String firstName,
    String lastName,
    String fullName,
    Long departmentId,
    User.Role role,
    Set<String> permissions,
    Boolean enabled,
    LocalDateTime lastLogin,
    LocalDateTime createdAt
) {
    
    public static UserDTO fromUser(User user) {
        Set<String> permissionNames = user.getPermissions().stream()
                .map(permission -> permission.getName())
                .collect(Collectors.toSet());
                
        return new UserDTO(
            user.getId(),
            user.getUsername(),
            user.getEmail(),
            user.getFirstName(),
            user.getLastName(),
            user.getFullName(),
            user.getDepartmentId(),
            user.getRole(),
            permissionNames,
            user.getEnabled(),
            user.getLastLogin(),
            user.getCreatedAt()
        );
    }
}
