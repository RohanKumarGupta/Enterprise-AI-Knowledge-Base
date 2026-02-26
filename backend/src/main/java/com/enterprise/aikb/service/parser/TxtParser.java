package com.enterprise.aikb.service.parser;

import lombok.extern.slf4j.Slf4j;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@Slf4j
public class TxtParser implements DocumentParser {

    @Override
    public String parseText(Path filePath) throws IOException {
        try {
            return Files.readString(filePath);
        } catch (Exception e) {
            log.error("Failed to parse TXT: {}", filePath, e);
            throw new IOException("Failed to parse TXT file: " + e.getMessage());
        }
    }

    @Override
    public int countPages(Path filePath) throws IOException {
        try {
            String content = Files.readString(filePath);
            int lines = content.split("\n").length;
            return Math.max(1, (int) Math.ceil(lines / 60.0)); // Rough estimate: 60 lines per page
        } catch (Exception e) {
            log.error("Failed to count TXT pages: {}", filePath, e);
            throw new IOException("Failed to count TXT pages: " + e.getMessage());
        }
    }

    @Override
    public String extractMetadata(Path filePath) throws IOException {
        try {
            String content = Files.readString(filePath);
            StringBuilder metadata = new StringBuilder();
            
            metadata.append("File size: ").append(Files.size(filePath)).append(" bytes\n");
            metadata.append("Lines: ").append(content.split("\n").length).append("\n");
            metadata.append("Characters: ").append(content.length()).append("\n");
            metadata.append("Words: ").append(content.split("\\s+").length).append("\n");
            
            return metadata.toString();
        } catch (Exception e) {
            log.error("Failed to extract TXT metadata: {}", filePath, e);
            throw new IOException("Failed to extract TXT metadata: " + e.getMessage());
        }
    }
}
