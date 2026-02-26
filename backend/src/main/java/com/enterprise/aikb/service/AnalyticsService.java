package com.enterprise.aikb.service;

import com.enterprise.aikb.dto.AnalyticsDTO;
import com.enterprise.aikb.dto.QueryAnalyticsDTO;
import com.enterprise.aikb.dto.UserAnalyticsDTO;
import com.enterprise.aikb.entity.QueryLog;
import com.enterprise.aikb.repository.QueryLogRepository;
import com.enterprise.aikb.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class AnalyticsService {

    private final QueryLogRepository queryLogRepository;
    private final UserRepository userRepository;

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'KNOWLEDGE_ADMIN')")
    public AnalyticsDTO getOverallAnalytics(LocalDateTime startDate, LocalDateTime endDate) {
        List<QueryLog> logs = queryLogRepository.findByTimestampBetween(startDate, endDate);
        
        long totalQueries = logs.size();
        long successfulQueries = logs.stream()
            .mapToLong(log -> log.getResponse() != null && !log.getResponse().contains("error") ? 1 : 0)
            .sum();
        
        double averageResponseTime = logs.stream()
            .mapToLong(QueryLog::getResponseTime)
            .average()
            .orElse(0.0);
        
        double averageConfidence = logs.stream()
            .mapToDouble(QueryLog::getConfidence)
            .average()
            .orElse(0.0);
        
        Map<String, Long> topQueries = logs.stream()
            .collect(Collectors.groupingBy(
                QueryLog::getQuery,
                Collectors.counting()
            ))
            .entrySet().stream()
            .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
            .limit(10)
            .collect(Collectors.toMap(
                Map.Entry::getKey,
                Map.Entry::getValue,
                (e1, e2) -> e1,
                java.util.LinkedHashMap::new
            ));
        
        long totalTokens = logs.stream()
            .mapToLong(QueryLog::getTokensUsed)
            .sum();
        
        return AnalyticsDTO.builder()
            .totalQueries(totalQueries)
            .successfulQueries(successfulQueries)
            .successRate(totalQueries > 0 ? (double) successfulQueries / totalQueries : 0.0)
            .averageResponseTime(averageResponseTime)
            .averageConfidence(averageConfidence)
            .totalTokensUsed(totalTokens)
            .topQueries(topQueries)
            .period(startDate + " to " + endDate)
            .build();
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'KNOWLEDGE_ADMIN')")
    public UserAnalyticsDTO getUserAnalytics(Long userId, LocalDateTime startDate, LocalDateTime endDate) {
        List<QueryLog> userLogs = queryLogRepository.findByUserIdAndTimestampBetween(userId, startDate, endDate);
        
        long totalQueries = userLogs.size();
        double averageResponseTime = userLogs.stream()
            .mapToLong(QueryLog::getResponseTime)
            .average()
            .orElse(0.0);
        
        Map<String, Long> queryFrequency = userLogs.stream()
            .collect(Collectors.groupingBy(
                QueryLog::getQuery,
                Collectors.counting()
            ));
        
        return UserAnalyticsDTO.builder()
            .userId(userId)
            .totalQueries(totalQueries)
            .averageResponseTime(averageResponseTime)
            .queryFrequency(queryFrequency)
            .build();
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'KNOWLEDGE_ADMIN')")
    public Page<QueryAnalyticsDTO> getQueryAnalytics(Pageable pageable) {
        return queryLogRepository.findAll(pageable)
            .map(this::convertToQueryAnalyticsDTO);
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'KNOWLEDGE_ADMIN')")
    public List<QueryAnalyticsDTO> getFailedQueries(LocalDateTime startDate, LocalDateTime endDate) {
        return queryLogRepository.findByTimestampBetweenAndConfidenceLessThan(startDate, endDate, 0.5)
            .stream()
            .map(this::convertToQueryAnalyticsDTO)
            .collect(Collectors.toList());
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'KNOWLEDGE_ADMIN')")
    public Map<String, Object> getSystemMetrics() {
        long totalUsers = userRepository.count();
        long activeUsers = userRepository.countByEnabledTrue();
        
        Map<String, Long> usersByRole = userRepository.findAll().stream()
            .collect(Collectors.groupingBy(
                user -> user.getRole().toString(),
                Collectors.counting()
            ));
        
        return Map.of(
            "totalUsers", totalUsers,
            "activeUsers", activeUsers,
            "usersByRole", usersByRole
        );
    }

    public void logQuery(Long userId, String query, String sessionId) {
        QueryLog log = QueryLog.builder()
            .userId(userId)
            .query(query)
            .sessionId(sessionId)
            .timestamp(LocalDateTime.now())
            .build();
        
        queryLogRepository.save(log);
    }

    public void logResponse(Long userId, String response, double confidence, long responseTime) {
        // Find the most recent query for this user and update it
        QueryLog log = queryLogRepository.findTopByUserIdOrderByTimestampDesc(userId)
            .orElseThrow(() -> new RuntimeException("No query found for user"));
        
        log.setResponse(response);
        log.setConfidence(confidence);
        log.setResponseTime(responseTime);
        log.setTokensUsed(estimateTokens(response));
        
        queryLogRepository.save(log);
    }

    private QueryAnalyticsDTO convertToQueryAnalyticsDTO(QueryLog log) {
        return QueryAnalyticsDTO.builder()
            .id(log.getId())
            .userId(log.getUserId())
            .query(log.getQuery())
            .response(log.getResponse())
            .confidence(log.getConfidence())
            .responseTime(log.getResponseTime())
            .tokensUsed(log.getTokensUsed())
            .sessionId(log.getSessionId())
            .timestamp(log.getTimestamp())
            .build();
    }

    private int estimateTokens(String text) {
        if (text == null) return 0;
        // Rough estimation: ~4 characters per token
        return (int) Math.ceil(text.length() / 4.0);
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'KNOWLEDGE_ADMIN')")
    public Map<String, Object> getDocumentAnalytics() {
        // This would typically involve querying document access patterns
        // For now, returning basic metrics
        return Map.of(
            "totalDocuments", 0L, // Would be populated from document repository
            "indexedDocuments", 0L,
            "averageChunksPerDocument", 0.0,
            "topAccessedDocuments", List.of()
        );
    }
}
