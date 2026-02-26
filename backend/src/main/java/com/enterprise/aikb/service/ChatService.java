package com.enterprise.aikb.service;

import com.enterprise.aikb.dto.ChatRequest;
import com.enterprise.aikb.dto.ChatResponse;
import com.enterprise.aikb.dto.CitationDTO;
import com.enterprise.aikb.entity.User;
import com.enterprise.aikb.service.rag.RagService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.InMemoryChatMemory;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ChatService {

    private final RagService ragService;
    private final ChatClient chatClient;
    private final VectorStore vectorStore;
    private final AnalyticsService analyticsService;
    private final InMemoryChatMemory chatMemory = new InMemoryChatMemory();

    private static final String SYSTEM_PROMPT = """
        You are an enterprise knowledge assistant.
        You must answer questions ONLY using the provided document context.
        If the answer is not present in the context, clearly say:
        "I could not find this information in the authorized documents."
        
        Rules:
        - Never use external knowledge.
        - Respect user access permissions.
        - Cite document name, page number, and section.
        - Be concise, professional, and factual.
        - Do not hallucinate.
        """;

    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'KNOWLEDGE_ADMIN', 'EMPLOYEE')")
    public ChatResponse chat(ChatRequest request, User currentUser) {
        long startTime = System.currentTimeMillis();
        
        try {
            // Log query for analytics
            analyticsService.logQuery(currentUser.getId(), request.query(), request.sessionId());
            
            // Retrieve relevant documents using RAG
            List<Document> relevantDocs = ragService.retrieveRelevantDocuments(
                request.query(), 
                currentUser,
                request.topK() != null ? request.topK() : 5
            );
            
            if (relevantDocs.isEmpty()) {
                String noInfoResponse = "I could not find this information in the authorized documents.";
                analyticsService.logResponse(currentUser.getId(), noInfoResponse, 0, System.currentTimeMillis() - startTime);
                
                return ChatResponse.builder()
                    .response(noInfoResponse)
                    .confidence(0.0)
                    .citations(List.of())
                    .sources(List.of())
                    .sessionId(request.sessionId())
                    .build();
            }
            
            // Build context from retrieved documents
            String context = buildContext(relevantDocs);
            
            // Generate response using AI
            String fullPrompt = buildPrompt(request.query(), context);
            
            String aiResponse = chatClient.prompt()
                .system(SYSTEM_PROMPT)
                .user(fullPrompt)
                .advisors(new MessageChatMemoryAdvisor(chatMemory, request.sessionId(), 10))
                .call()
                .content();
            
            // Extract citations
            List<CitationDTO> citations = extractCitations(relevantDocs);
            
            // Calculate confidence score
            double confidence = calculateConfidence(relevantDocs, aiResponse);
            
            // Log response for analytics
            analyticsService.logResponse(currentUser.getId(), aiResponse, confidence, System.currentTimeMillis() - startTime);
            
            return ChatResponse.builder()
                .response(aiResponse)
                .confidence(confidence)
                .citations(citations)
                .sources(relevantDocs.stream()
                    .map(doc -> doc.getMetadata().get("title").toString())
                    .collect(Collectors.toList()))
                .sessionId(request.sessionId())
                .build();
                
        } catch (Exception e) {
            log.error("Error processing chat request", e);
            String errorResponse = "I apologize, but I encountered an error while processing your request. Please try again.";
            
            analyticsService.logResponse(currentUser.getId(), errorResponse, 0.0, System.currentTimeMillis() - startTime);
            
            return ChatResponse.builder()
                .response(errorResponse)
                .confidence(0.0)
                .citations(List.of())
                .sources(List.of())
                .sessionId(request.sessionId())
                .build();
        }
    }

    private String buildContext(List<Document> documents) {
        StringBuilder context = new StringBuilder();
        
        for (int i = 0; i < documents.size(); i++) {
            Document doc = documents.get(i);
            context.append("Document ").append(i + 1).append(":\n");
            context.append("Title: ").append(doc.getMetadata().get("title")).append("\n");
            context.append("Content: ").append(doc.getContent()).append("\n");
            
            if (doc.getMetadata().containsKey("page_number")) {
                context.append("Page: ").append(doc.getMetadata().get("page_number")).append("\n");
            }
            
            context.append("---\n");
        }
        
        return context.toString();
    }

    private String buildPrompt(String query, String context) {
        return String.format("""
            Context:
            %s
            
            Question: %s
            
            Please answer the question based only on the provided context. 
            If the information is not available in the context, state that clearly.
            Include citations to the specific documents you reference.
            """, context, query);
    }

    private List<CitationDTO> extractCitations(List<Document> documents) {
        return documents.stream()
            .map(doc -> CitationDTO.builder()
                .documentId((Long) doc.getMetadata().get("document_id"))
                .title(doc.getMetadata().get("title").toString())
                .pageNumber(doc.getMetadata().containsKey("page_number") ? 
                    (Integer) doc.getMetadata().get("page_number") : null)
                .section(doc.getMetadata().containsKey("section") ? 
                    doc.getMetadata().get("section").toString() : null)
                .confidence(doc.getMetadata().containsKey("similarity_score") ? 
                    (Double) doc.getMetadata().get("similarity_score") : 0.0)
                .build())
            .collect(Collectors.toList());
    }

    private double calculateConfidence(List<Document> documents, String response) {
        if (documents.isEmpty()) return 0.0;
        
        // Calculate average similarity score
        double avgSimilarity = documents.stream()
            .mapToDouble(doc -> doc.getMetadata().containsKey("similarity_score") ? 
                (Double) doc.getMetadata().get("similarity_score") : 0.0)
            .average()
            .orElse(0.0);
        
        // Adjust confidence based on response quality indicators
        if (response.contains("I could not find this information")) {
            return 0.0;
        }
        
        // Boost confidence if response contains citations
        boolean hasCitations = response.toLowerCase().contains("according to") || 
                              response.toLowerCase().contains("based on") ||
                              response.toLowerCase().contains("document");
        
        return Math.min(1.0, avgSimilarity + (hasCitations ? 0.2 : 0.0));
    }

    public void clearSession(String sessionId) {
        chatMemory.clear(sessionId);
    }
}
