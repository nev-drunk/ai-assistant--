package cn.cdlg.ai.config;

import cn.cdlg.ai.store.MongoChatMemoryStore;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.memory.chat.ChatMemoryProvider;
import dev.langchain4j.memory.chat.MessageWindowChatMemory;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.rag.content.retriever.ContentRetriever;
import dev.langchain4j.rag.content.retriever.EmbeddingStoreContentRetriever;
import dev.langchain4j.store.embedding.EmbeddingStore;
import dev.langchain4j.store.embedding.pinecone.PineconeEmbeddingStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

@Configuration
public class XiaozhiAgentConfig {

    @Autowired
    private MongoChatMemoryStore mangoChatMemoryStore;

    // 从配置文件读取Pinecone信息
    @Value("${pinecone.api-key}")
    private String pineconeApiKey;

    @Value("${pinecone.index-name}")
    private String pineconeIndexName;

    @Bean
    public ChatMemoryProvider chatMemoryProviderXiaozhi() {
        return memoryId ->
                MessageWindowChatMemory.builder()
                        .id(memoryId)
                        .maxMessages(20)
                        .chatMemoryStore(mangoChatMemoryStore)
                        .build();
    }

    // Pinecone向量存储 - 连接到云端数据库
    @Bean
    @Primary
    public EmbeddingStore<TextSegment> pineconeEmbeddingStore() {
        return PineconeEmbeddingStore.builder()
                .apiKey(pineconeApiKey)
                .index(pineconeIndexName)
                .build();
    }

    // 内容检索器 - 从Pinecone读取数据
    @Bean("contentRetrieverXiaozhi")
    public ContentRetriever contentRetrieverXiaozhi(
            EmbeddingStore<TextSegment> pineconeEmbeddingStore,
            EmbeddingModel embeddingModel) {

        return EmbeddingStoreContentRetriever.builder()
                .embeddingStore(pineconeEmbeddingStore)  // 使用Pinecone存储
                .embeddingModel(embeddingModel)
                .maxResults(3)    // 最多返回3个相关结果
                .minScore(0.7)    // 相关性最低分数
                .build();
    }
}