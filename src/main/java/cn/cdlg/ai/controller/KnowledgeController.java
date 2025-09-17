package cn.cdlg.ai.controller;

import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.document.loader.FileSystemDocumentLoader;
import dev.langchain4j.data.document.parser.apache.pdfbox.ApachePdfBoxDocumentParser;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel; // Corrected import path
import dev.langchain4j.store.embedding.EmbeddingStore;
import dev.langchain4j.store.embedding.EmbeddingStoreIngestor;
import dev.langchain4j.data.document.splitter.DocumentSplitters; // Corrected import for splitters
import lombok.RequiredArgsConstructor;
import org.apache.commons.io.FilenameUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/knowledge")
@RequiredArgsConstructor
public class KnowledgeController {

    private static final Logger log = LoggerFactory.getLogger(KnowledgeController.class);
    private static final String TEMP_DIR = System.getProperty("java.io.tmpdir") + "/knowledge_upload/";
    private static final List<String> SUPPORTED_EXTENSIONS = List.of("pdf", "md", "txt");

    private final EmbeddingStore<TextSegment> pineconeEmbeddingStore;
    private final EmbeddingModel embeddingModel; // Corrected type

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<UploadResult>> uploadKnowledge(@RequestParam("files") MultipartFile[] files) {
        if (files == null || files.length == 0) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.fail("请选择要上传的文件（支持PDF、MD、TXT）"));
        }

        File tempDir = new File(TEMP_DIR);
        if (!tempDir.exists() && !tempDir.mkdirs()) {
            log.error("创建临时目录失败: {}", TEMP_DIR);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.fail("服务器存储目录创建失败，请稍后重试"));
        }

        List<Document> documents = new ArrayList<>();
        int successCount = 0;
        int failCount = 0;

        for (MultipartFile file : files) {
            String originalFilename = file.getOriginalFilename();
            try {
                if (file.isEmpty()) {
                    log.warn("跳过空文件: {}", originalFilename);
                    failCount++;
                    continue;
                }

                String fileExt = FilenameUtils.getExtension(originalFilename).toLowerCase();
                if (!SUPPORTED_EXTENSIONS.contains(fileExt)) {
                    log.warn("不支持的文件格式: {}（仅支持{}）", originalFilename, SUPPORTED_EXTENSIONS);
                    failCount++;
                    continue;
                }

                if (file.getSize() > 100 * 1024 * 1024) {
                    log.warn("文件过大: {}（超过100MB）", originalFilename);
                    failCount++;
                    continue;
                }

                String tempFileName = System.currentTimeMillis() + "_" + originalFilename;
                Path tempFilePath = Path.of(TEMP_DIR + tempFileName);
                Files.copy(file.getInputStream(), tempFilePath, StandardCopyOption.REPLACE_EXISTING);
                File tempFile = tempFilePath.toFile();

                Document document = parseDocument(tempFile, fileExt);
                if (document == null || document.text().trim().isEmpty()) {
                    log.warn("文档解析后无有效内容: {}", originalFilename);
                    failCount++;
                    continue;
                }

                document.metadata().put("filename", originalFilename);
                document.metadata().put("uploadTime", System.currentTimeMillis());
                document.metadata().put("fileExt", fileExt);
                documents.add(document);
                successCount++;

            } catch (Exception e) {
                log.error("处理文件失败: {}", originalFilename, e);
                failCount++;
            }
        }

        if (!documents.isEmpty()) {
            try {
                // Using DocumentSplitters utility class (standard approach)
                EmbeddingStoreIngestor ingestor = EmbeddingStoreIngestor.builder()
                        .embeddingModel(embeddingModel)
                        .embeddingStore(pineconeEmbeddingStore)
                        .documentSplitter(DocumentSplitters.recursive(512, 128)) // Using DocumentSplitters
                        .build();

                ingestor.ingest(documents);
                log.info("成功将{}个文档存入向量库", documents.size());
            } catch (Exception e) {
                log.error("向量库存储失败", e);
                cleanTempFiles(tempDir);
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(ApiResponse.fail("知识库入库失败，请检查向量库配置"));
            }
        }

        cleanTempFiles(tempDir);
        UploadResult result = new UploadResult(successCount, failCount, SUPPORTED_EXTENSIONS);
        return ResponseEntity.ok(ApiResponse.success("上传完成", result));
    }

    private Document parseDocument(File tempFile, String fileExt) throws IOException {
        switch (fileExt) {
            case "pdf":
                return FileSystemDocumentLoader.loadDocument(
                        tempFile.toPath(),
                        new ApachePdfBoxDocumentParser()
                );
            case "md":
            case "txt":
                return FileSystemDocumentLoader.loadDocument(tempFile.toPath());
            default:
                return null;
        }
    }

    private void cleanTempFiles(File tempDir) {
        File[] tempFiles = tempDir.listFiles();
        if (tempFiles == null) return;
        for (File file : tempFiles) {
            if (file.delete()) {
                log.debug("清理临时文件: {}", file.getName());
            }
        }
    }

    // 响应模型保持不变
    public static class ApiResponse<T> {
        private int code;
        private String message;
        private T data;

        public static <T> ApiResponse<T> success(String message, T data) {
            ApiResponse<T> response = new ApiResponse<>();
            response.code = 200;
            response.message = message;
            response.data = data;
            return response;
        }

        public static <T> ApiResponse<T> fail(String message) {
            ApiResponse<T> response = new ApiResponse<>();
            response.code = 500;
            response.message = message;
            return response;
        }

        // Getter和Setter
        public int getCode() { return code; }
        public void setCode(int code) { this.code = code; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public T getData() { return data; }
        public void setData(T data) { this.data = data; }
    }

    public static class UploadResult {
        private int successCount;
        private int failCount;
        private List<String> supportedFormats;

        public UploadResult(int successCount, int failCount, List<String> supportedFormats) {
            this.successCount = successCount;
            this.failCount = failCount;
            this.supportedFormats = supportedFormats;
        }

        // Getter和Setter
        public int getSuccessCount() { return successCount; }
        public void setSuccessCount(int successCount) { this.successCount = successCount; }
        public int getFailCount() { return failCount; }
        public void setFailCount(int failCount) { this.failCount = failCount; }
        public List<String> getSupportedFormats() { return supportedFormats; }
        public void setSupportedFormats(List<String> supportedFormats) { this.supportedFormats = supportedFormats; }
    }
}