package com.enterprise.aikb.repository;

import com.enterprise.aikb.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    Optional<User> findByEmail(String email);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);

    List<User> findByDepartmentId(Long departmentId);

    List<User> findByRole(User.Role role);

    Page<User> findByRoleAndDepartmentId(User.Role role, Long departmentId, Pageable pageable);

    @Query("SELECT u FROM User u WHERE u.enabled = true AND (u.firstName LIKE %:search% OR u.lastName LIKE %:search% OR u.username LIKE %:search% OR u.email LIKE %:search%)")
    Page<User> findActiveUsersBySearch(@Param("search") String search, Pageable pageable);

    @Query("SELECT u FROM User u WHERE u.role = :role AND u.enabled = true")
    List<User> findActiveUsersByRole(@Param("role") User.Role role);

    @Modifying
    @Query("UPDATE User u SET u.lastLogin = :lastLogin WHERE u.id = :userId")
    void updateLastLogin(@Param("userId") Long userId, @Param("lastLogin") LocalDateTime lastLogin);

    @Query("SELECT COUNT(u) FROM User u WHERE u.role = :role AND u.enabled = true")
    long countActiveUsersByRole(@Param("role") User.Role role);

    @Query("SELECT COUNT(u) FROM User u WHERE u.departmentId = :departmentId AND u.enabled = true")
    long countActiveUsersByDepartment(@Param("departmentId") Long departmentId);
}
