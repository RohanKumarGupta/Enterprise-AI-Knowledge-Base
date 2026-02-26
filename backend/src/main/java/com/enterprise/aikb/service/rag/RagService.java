package com.enterprise.aikb.service.rag;

import com.enterprise.aikb.entity.Document;
import com.enterprise.aikb.entity.User;
import com.enterprise.aikb.repository.DocumentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.document.DocumentPage;
import org.springframework.ai.document.DocumentRetriever;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.Filter;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RagService {

    private final VectorStore vectorStore;
    private final DocumentRepository documentRepository;
    private final FilterExpressionBuilder filterBuilder;

    public List<org.springframework.ai.document.Document> retrieveRelevantDocuments(
            String query, 
            User currentUser, 
            int topK) {
        
        try {
            // Build access filter based on user role and permissions
            Filter.Expression accessFilter = buildAccessFilter(currentUser);
            
            // Perform similarity search with access filter
            List<org.springframework.ai.document.Document> documents = vectorStore.similaritySearch(
                query, 
                topK,
                accessFilter
            );
            
            // Filter out deleted documents and apply additional business logic
            return documents.stream()
                .filter(doc -> isDocumentAccessible(doc, currentUser))
                .collect(Collectors.toList());
                
        } catch (Exception e) {
            log.error("Error retrieving documents for query: {}", query, e);
            throw new RuntimeException("Failed to retrieve relevant documents", e);
        }
    }

    private Filter.Expression buildAccessFilter(User currentUser) {
        Filter.ExpressionBuilder builder = new FilterExpressionBuilder();
        
        switch (currentUser.getRole()) {
            case SUPER_ADMIN:
                // Super admin can access all non-deleted documents
                return builder.eq("is_deleted", false).build();
                
            case KNOWLEDGE_ADMIN:
                // Knowledge admin can access all documents in their department
                Filter.Expression deptFilter = builder.eq("department_id", currentUser.getDepartmentId()).build();
                Filter.Expression notDeletedFilter = builder.eq("is_deleted", false).build();
                return builder.and(deptFilter, notDeletedFilter).build();
                
            case EMPLOYEE:
                // Employee can access documents with their role
                Filter.Expression roleFilter = builder.in("allowed_roles", currentUser.getRole().toString()).build();
                Filter.Expression notDeletedFilter = builder.eq("is_deleted", false).build();
                Filter.Expression activeFilter = builder.eq("is_active", true).build();
                return builder.and(roleFilter, notDeletedFilter, activeFilter).build();
                
            default:
                throw new RuntimeException("Unknown user role: " + currentUser.getRole());
        }
    }

    private boolean isDocumentAccessible(org.springframework.ai.document.Document doc, User currentUser) {
        try {
            // Check if document is deleted
            if (doc.getMetadata().containsKey("is_deleted") && 
                Boolean.TRUE.equals(doc.getMetadata().get("is_deleted"))) {
                return false;
            }
            
            // Check if document is active
            if (doc.getMetadata().containsKey("is_active") && 
                Boolean.FALSE.equals(doc.getMetadata().get("is_active"))) {
                return false;
            }
            
            // Super admin can access everything
            if (currentUser.getRole() == User.Role.SUPER_ADMIN) {
                return true;
            }
            
            // Check department access for knowledge admin
            if (currentUser.getRole() == User.Role.KNOWLEDGE_ADMIN) {
                if (doc.getMetadata().containsKey("department_id")) {
                    Long docDeptId = ((Number) doc.getMetadata().get("department_id")).longValue();
                    return docDeptId.equals(currentUser.getDepartmentId());
                }
                return false;
            }
            
            // Check role-based access for employees
            if (currentUser.getRole() == User.Role.EMPLOYEE) {
                if (doc.getMetadata().containsKey("allowed_roles")) {
                    @SuppressWarnings("unchecked")
                    List<String> allowedRoles = (List<String>) doc.getMetadata().get("allowed_roles");
                    return allowedRoles.contains(currentUser.getRole().toString());
                }
                return false;
            }
            
            return false;
            
        } catch (Exception e) {
            log.error("Error checking document access", e);
            return false;
        }
    }

    public void addDocumentToVectorStore(com.enterprise.aikb.entity.Document document, 
                                       List<org.springframework.ai.document.Document> chunks) {
        try {
            // Add metadata to each chunk
            List<org.springframework.ai.document.Document> enrichedChunks = chunks.stream()
                .map(chunk -> {
                    chunk.getMetadata().put("document_id", document.getId());
                    chunk.getMetadata().put("title", document.getTitle());
                    chunk.getMetadata().put("file_type", document.getFileType());
                    chunk.getMetadata().put("department_id", document.getDepartmentId());
                    chunk.getMetadata().put("uploaded_by", document.getUploadedBy());
                    chunk.getMetadata().put("confidentiality", document.getConfidentiality().toString());
                    chunk.getMetadata().put("is_deleted", document.getIsDeleted());
                    chunk.getMetadata().put("is_active", document.getIsActive());
                    chunk.getMetadata().put("allowed_roles", document.getAllowedRoles().stream()
                        .map(Enum::toString)
                        .collect(Collectors.toList()));
                    return chunk;
                })
                .collect(Collectors.toList());
            
            // Add to vector store
            vectorStore.add(enrichedChunks);
            
            log.info("Added {} chunks for document {} to vector store", enrichedChunks.size(), document.getId());
            
        } catch (Exception e) {
            log.error("Error adding document {} to vector store", document.getId(), e);
            throw new RuntimeException("Failed to add document to vector store", e);
        }
    }

    public void removeDocumentFromVectorStore(Long documentId) {
        try {
            Filter.ExpressionBuilder builder = new FilterExpressionBuilder();
            Filter.Expression filter = builder.eq("document_id", documentId).build();
            
            // Delete documents matching the filter
            vectorStore.delete(filter);
            
            log.info("Removed document {} from vector store", documentId);
            
        } catch (Exception e) {
            log.error("Error removing document {} from vector store", documentId, e);
            throw new RuntimeException("Failed to remove document from vector store", e);
        }
    }
}
