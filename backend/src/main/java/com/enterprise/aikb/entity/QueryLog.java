package com.enterprise.aikb.entity;

import jakarta.persistence.*;
import lombok.Builder;
import lombok.Data;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "query_logs")
@Data
@Builder
@EntityListeners(AuditingEntityListener.class)
public class QueryLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "query", columnDefinition = "TEXT")
    private String query;

    @Column(name = "response", columnDefinition = "TEXT")
    private String response;

    @Column(name = "confidence")
    private Double confidence;

    @Column(name = "response_time")
    private Long responseTime; // in milliseconds

    @Column(name = "tokens_used")
    private Integer tokensUsed;

    @Column(name = "session_id")
    private String sessionId;

    @CreatedDate
    @Column(name = "timestamp", nullable = false, updatable = false)
    private LocalDateTime timestamp;
}
