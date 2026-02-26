package com.enterprise.aikb.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "permissions")
public class Permission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 100)
    @Column(unique = true)
    private String name;

    @Size(max = 200)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PermissionType type;

    // Constructors
    public Permission() {}

    public Permission(String name, String description, PermissionType type) {
        this.name = name;
        this.description = description;
        this.type = type;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public PermissionType getType() { return type; }
    public void setType(PermissionType type) { this.type = type; }

    public enum PermissionType {
        DOCUMENT_READ,
        DOCUMENT_WRITE,
        DOCUMENT_DELETE,
        USER_MANAGE,
        ANALYTICS_VIEW,
        DEPARTMENT_MANAGE,
        SYSTEM_ADMIN
    }
}
