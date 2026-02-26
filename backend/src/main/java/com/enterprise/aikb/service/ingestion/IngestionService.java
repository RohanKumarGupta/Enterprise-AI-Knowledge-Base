package com.enterprise.aikb.service.ingestion;

import com.enterprise.aikb.entity.Document;
import com.enterprise.aikb.service.DocumentService;
import com.enterprise.aikb.service.rag.RagService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.document.Document;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.transformer.TokenTextSplitter;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Service
@RequiredArgsConstructor
@Slf4j
public class IngestionService {

    private final DocumentService documentService;
    private final RagService ragService;
    private final EmbeddingModel embeddingModel;
    private final TokenTextSplitter textSplitter;

    private static final int CHUNK_SIZE = 500;
    private static final int CHUNK_OVERLAP = 100;

    @Async
    public CompletableFuture<Void> ingestDocument(Document document) {
        try {
            log.info("Starting ingestion for document: {}", document.getId());
            
            // Parse document content
            String content = parseDocument(document);
            
            // Split into chunks
            List<Document> chunks = chunkDocument(document, content);
            
            // Add to vector store
            ragService.addDocumentToVectorStore(document, chunks);
            
            // Update document status
            document.setIndexedAt(java.time.LocalDateTime.now());
            document.setChunkCount(chunks.size());
            
            log.info("Successfully ingested document: {} with {} chunks", document.getId(), chunks.size());
            
        } catch (Exception e) {
            log.error("Failed to ingest document: {}", document.getId(), e);
            throw new RuntimeException("Document ingestion failed", e);
        }
        
        return CompletableFuture.completedFuture(null);
    }

    @Async
    public CompletableFuture<Void> reindexDocument(Document document) {
        try {
            log.info("Starting re-indexing for document: {}", document.getId());
            
            // Remove existing chunks from vector store
            ragService.removeDocumentFromVectorStore(document.getId());
            
            // Re-ingest document
            ingestDocument(document);
            
            log.info("Successfully re-indexed document: {}", document.getId());
            
        } catch (Exception e) {
            log.error("Failed to re-index document: {}", document.getId(), e);
            throw new RuntimeException("Document re-indexing failed", e);
        }
        
        return CompletableFuture.completedFuture(null);
    }

    private String parseDocument(Document document) throws Exception {
        Path filePath = Paths.get(document.getFilePath());
        var parser = documentService.getParser(document.getFileType());
        return parser.parseText(filePath);
    }

    private List<Document> chunkDocument(Document document, String content) {
        List<Document> chunks = new ArrayList<>();
        
        // Configure text splitter
        textSplitter.setChunkSize(CHUNK_SIZE);
        textSplitter.setChunkOverlap(CHUNK_OVERLAP);
        
        // Split content into chunks
        List<String> textChunks = textSplitter.split(content);
        
        for (int i = 0; i < textChunks.size(); i++) {
            String chunkText = textChunks.get(i);
            
            // Create document chunk with metadata
            Map<String, Object> metadata = Map.of(
                "chunk_index", i,
                "total_chunks", textChunks.size(),
                "chunk_size", chunkText.length(),
                "document_title", document.getTitle(),
                "file_type", document.getFileType(),
                "created_at", document.getCreatedAt().toString()
            );
            
            Document chunk = new Document(chunkText, metadata);
            chunks.add(chunk);
        }
        
        return chunks;
    }

    public List<String> validateDocument(Document document) {
        List<String> errors = new ArrayList<>();
        
        try {
            // Check if file exists
            Path filePath = Paths.get(document.getFilePath());
            if (!filePath.toFile().exists()) {
                errors.add("Document file not found: " + document.getFilePath());
                return errors;
            }
            
            // Try to parse document
            var parser = documentService.getParser(document.getFileType());
            String content = parser.parseText(filePath);
            
            if (content == null || content.trim().isEmpty()) {
                errors.add("Document content is empty");
            }
            
            // Check content length
            if (content.length() > 10_000_000) { // 10MB limit
                errors.add("Document content too large (max 10MB)");
            }
            
        } catch (Exception e) {
            errors.add("Failed to parse document: " + e.getMessage());
        }
        
        return errors;
    }
}
