package com.enterprise.aikb.service;

import com.enterprise.aikb.dto.DocumentDTO;
import com.enterprise.aikb.dto.DocumentUploadRequest;
import com.enterprise.aikb.entity.Document;
import com.enterprise.aikb.entity.User;
import com.enterprise.aikb.repository.DocumentRepository;
import com.enterprise.aikb.service.parser.DocumentParser;
import com.enterprise.aikb.service.parser.PdfParser;
import com.enterprise.aikb.service.parser.DocxParser;
import com.enterprise.aikb.service.parser.TxtParser;
import com.enterprise.aikb.service.ingestion.IngestionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final IngestionService ingestionService;
    private final UserService userService;
    
    private static final List<String> ALLOWED_FILE_TYPES = Arrays.asList("pdf", "docx", "txt");
    private static final long MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'KNOWLEDGE_ADMIN')")
    public DocumentDTO uploadDocument(DocumentUploadRequest request, MultipartFile file, User currentUser) {
        validateFile(file);
        
        try {
            // Create upload directory if it doesn't exist
            Path uploadDir = Paths.get("uploads");
            if (!Files.exists(uploadDir)) {
                Files.createDirectories(uploadDir);
            }
            
            // Generate unique filename
            String originalFilename = file.getOriginalFilename();
            String fileExtension = getFileExtension(originalFilename);
            String uniqueFilename = UUID.randomUUID() + "." + fileExtension;
            Path filePath = uploadDir.resolve(uniqueFilename);
            
            // Save file
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            
            // Create document entity
            Document document = new Document();
            document.setTitle(request.title() != null ? request.title() : originalFilename);
            document.setDescription(request.description());
            document.setFilename(originalFilename);
            document.setFileType(fileExtension);
            document.setFileSize(file.getSize());
            document.setFilePath(filePath.toString());
            document.setDepartmentId(request.departmentId());
            document.setUploadedBy(currentUser.getId());
            document.setConfidentiality(request.confidentiality());
            
            // Set allowed roles
            if (request.allowedRoles() != null) {
                document.getAllowedRoles().addAll(request.allowedRoles());
            } else {
                // Default to all roles if not specified
                document.getAllowedRoles().addAll(Arrays.asList(User.Role.values()));
            }
            
            // Save document
            document = documentRepository.save(document);
            
            // Trigger async ingestion
            ingestionService.ingestDocument(document);
            
            log.info("Document uploaded successfully: {} by user: {}", document.getId(), currentUser.getUsername());
            return DocumentDTO.fromDocument(document);
            
        } catch (IOException e) {
            log.error("Failed to upload document", e);
            throw new RuntimeException("Failed to upload document: " + e.getMessage());
        }
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'KNOWLEDGE_ADMIN')")
    public DocumentDTO updateDocument(Long documentId, DocumentUploadRequest request, User currentUser) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document not found"));
        
        // Update fields
        if (request.title() != null) {
            document.setTitle(request.title());
        }
        if (request.description() != null) {
            document.setDescription(request.description());
        }
        if (request.departmentId() != null) {
            document.setDepartmentId(request.departmentId());
        }
        if (request.confidentiality() != null) {
            document.setConfidentiality(request.confidentiality());
        }
        if (request.allowedRoles() != null) {
            document.getAllowedRoles().clear();
            document.getAllowedRoles().addAll(request.allowedRoles());
        }
        
        document = documentRepository.save(document);
        
        // Re-index document
        ingestionService.reindexDocument(document);
        
        log.info("Document updated: {} by user: {}", documentId, currentUser.getUsername());
        return DocumentDTO.fromDocument(document);
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'KNOWLEDGE_ADMIN')")
    public void deleteDocument(Long documentId, User currentUser) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document not found"));
        
        // Soft delete
        document.setIsDeleted(true);
        document.setIsActive(false);
        documentRepository.save(document);
        
        // Remove from vector store
        ingestionService.removeDocumentFromVectorStore(documentId);
        
        log.info("Document deleted: {} by user: {}", documentId, currentUser.getUsername());
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'KNOWLEDGE_ADMIN', 'EMPLOYEE')")
    public Page<DocumentDTO> getDocuments(User currentUser, Pageable pageable) {
        Page<Document> documents;
        
        if (currentUser.getRole() == User.Role.SUPER_ADMIN) {
            documents = documentRepository.findByIsDeletedFalse(pageable);
        } else if (currentUser.getRole() == User.Role.KNOWLEDGE_ADMIN) {
            documents = documentRepository.findByIsDeletedFalseAndDepartmentId(currentUser.getDepartmentId(), pageable);
        } else {
            documents = documentRepository.findByIsDeletedFalseAndAllowedRolesContaining(currentUser.getRole(), pageable);
        }
        
        return documents.map(DocumentDTO::fromDocument);
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'KNOWLEDGE_ADMIN', 'EMPLOYEE')")
    public Optional<DocumentDTO> getDocument(Long documentId, User currentUser) {
        Optional<Document> documentOpt = documentRepository.findById(documentId);
        
        if (documentOpt.isEmpty()) {
            return Optional.empty();
        }
        
        Document document = documentOpt.get();
        
        // Check access permissions
        if (!hasDocumentAccess(document, currentUser)) {
            throw new RuntimeException("Access denied to document");
        }
        
        return Optional.of(DocumentDTO.fromDocument(document));
    }

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'KNOWLEDGE_ADMIN')")
    public void reindexDocument(Long documentId, User currentUser) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document not found"));
        
        ingestionService.reindexDocument(document);
        log.info("Document re-indexed: {} by user: {}", documentId, currentUser.getUsername());
    }

    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new RuntimeException("File is empty");
        }
        
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new RuntimeException("File size exceeds maximum limit of 50MB");
        }
        
        String fileExtension = getFileExtension(file.getOriginalFilename());
        if (!ALLOWED_FILE_TYPES.contains(fileExtension.toLowerCase())) {
            throw new RuntimeException("File type not allowed. Allowed types: " + ALLOWED_FILE_TYPES);
        }
    }

    private String getFileExtension(String filename) {
        if (filename == null || filename.lastIndexOf('.') == -1) {
            return "";
        }
        return filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
    }

    private boolean hasDocumentAccess(Document document, User user) {
        if (user.getRole() == User.Role.SUPER_ADMIN) {
            return true;
        }
        
        if (user.getRole() == User.Role.KNOWLEDGE_ADMIN && 
            document.getDepartmentId().equals(user.getDepartmentId())) {
            return true;
        }
        
        return document.getAllowedRoles().contains(user.getRole());
    }

    public DocumentParser getParser(String fileType) {
        switch (fileType.toLowerCase()) {
            case "pdf":
                return new PdfParser();
            case "docx":
                return new DocxParser();
            case "txt":
                return new TxtParser();
            default:
                throw new RuntimeException("Unsupported file type: " + fileType);
        }
    }
}
