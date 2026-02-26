package com.enterprise.aikb.service.parser;

import lombok.extern.slf4j.Slf4j;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;

import java.io.IOException;
import java.nio.file.Path;

@Slf4j
public class DocxParser implements DocumentParser {

    @Override
    public String parseText(Path filePath) throws IOException {
        try (XWPFDocument document = new XWPFDocument(filePath.toFile())) {
            try (XWPFWordExtractor extractor = new XWPFWordExtractor(document)) {
                return extractor.getText();
            }
        } catch (Exception e) {
            log.error("Failed to parse DOCX: {}", filePath, e);
            throw new IOException("Failed to parse DOCX file: " + e.getMessage());
        }
    }

    @Override
    public int countPages(Path filePath) throws IOException {
        try (XWPFDocument document = new XWPFDocument(filePath.toFile())) {
            // Approximate page count based on paragraphs
            int paragraphs = document.getParagraphs().size();
            return Math.max(1, (int) Math.ceil(paragraphs / 25.0)); // Rough estimate
        } catch (Exception e) {
            log.error("Failed to count DOCX pages: {}", filePath, e);
            throw new IOException("Failed to count DOCX pages: " + e.getMessage());
        }
    }

    @Override
    public String extractMetadata(Path filePath) throws IOException {
        try (XWPFDocument document = new XWPFDocument(filePath.toFile())) {
            StringBuilder metadata = new StringBuilder();
            
            if (document.getProperties() != null) {
                if (document.getProperties().getCoreProperties() != null) {
                    metadata.append("Title: ").append(document.getProperties().getCoreProperties().getTitle()).append("\n");
                    metadata.append("Author: ").append(document.getProperties().getCoreProperties().getCreator()).append("\n");
                    metadata.append("Subject: ").append(document.getProperties().getCoreProperties().getSubject()).append("\n");
                    metadata.append("Description: ").append(document.getProperties().getCoreProperties().getDescription()).append("\n");
                }
            }
            
            metadata.append("Paragraphs: ").append(document.getParagraphs().size()).append("\n");
            metadata.append("Tables: ").append(document.getTables().size()).append("\n");
            
            return metadata.toString();
        } catch (Exception e) {
            log.error("Failed to extract DOCX metadata: {}", filePath, e);
            throw new IOException("Failed to extract DOCX metadata: " + e.getMessage());
        }
    }
}
