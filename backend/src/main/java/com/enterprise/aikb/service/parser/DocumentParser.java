package com.enterprise.aikb.service.parser;

import java.io.IOException;
import java.nio.file.Path;

public interface DocumentParser {
    
    String parseText(Path filePath) throws IOException;
    
    int countPages(Path filePath) throws IOException;
    
    String extractMetadata(Path filePath) throws IOException;
}
