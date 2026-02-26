package com.enterprise.aikb.service.parser;

import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;

import java.io.IOException;
import java.nio.file.Path;

@Slf4j
public class PdfParser implements DocumentParser {

    @Override
    public String parseText(Path filePath) throws IOException {
        try (PDDocument document = PDDocument.load(filePath.toFile())) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            return stripper.getText(document);
        } catch (Exception e) {
            log.error("Failed to parse PDF: {}", filePath, e);
            throw new IOException("Failed to parse PDF file: " + e.getMessage());
        }
    }

    @Override
    public int countPages(Path filePath) throws IOException {
        try (PDDocument document = PDDocument.load(filePath.toFile())) {
            return document.getNumberOfPages();
        } catch (Exception e) {
            log.error("Failed to count PDF pages: {}", filePath, e);
            throw new IOException("Failed to count PDF pages: " + e.getMessage());
        }
    }

    @Override
    public String extractMetadata(Path filePath) throws IOException {
        try (PDDocument document = PDDocument.load(filePath.toFile())) {
            StringBuilder metadata = new StringBuilder();
            
            if (document.getDocumentInformation() != null) {
                metadata.append("Title: ").append(document.getDocumentInformation().getTitle()).append("\n");
                metadata.append("Author: ").append(document.getDocumentInformation().getAuthor()).append("\n");
                metadata.append("Subject: ").append(document.getDocumentInformation().getSubject()).append("\n");
                metadata.append("Creator: ").append(document.getDocumentInformation().getCreator()).append("\n");
                metadata.append("Producer: ").append(document.getDocumentInformation().getProducer()).append("\n");
            }
            
            metadata.append("Pages: ").append(document.getNumberOfPages()).append("\n");
            
            return metadata.toString();
        } catch (Exception e) {
            log.error("Failed to extract PDF metadata: {}", filePath, e);
            throw new IOException("Failed to extract PDF metadata: " + e.getMessage());
        }
    }
}
