package cn.cdlg.ai.config;

import dev.langchain4j.model.chat.StreamingChatLanguageModel;
import dev.langchain4j.model.openai.OpenAiStreamingChatModel;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;

@Configuration
public class ModelConfig {

    @Bean("myQwenStreamingChatModel")
    public StreamingChatLanguageModel qwenStreamingChatModel() {
        return OpenAiStreamingChatModel.builder()
                .baseUrl("https://dashscope.aliyuncs.com/compatible-mode/v1")  // 通义千问兼容 OpenAI 的 API 端点
                .apiKey("sk-8e8f6806acff46bd97a4d04b7cd65db3")
                .modelName("qwen-plus")
                .temperature(0.7)
                .timeout(Duration.ofSeconds(60))
                .logRequests(true)
                .logResponses(true)
                .build();
    }

    @Bean("deepseek-chat")
    public StreamingChatLanguageModel deepseekChatModel() {
        return OpenAiStreamingChatModel.builder()
                .baseUrl("https://api.deepseek.com")  // DeepSeek API 端点
                .apiKey("sk-6f608864d6ea41eeaf8eca07e52ff984")
                .modelName("deepseek-chat")
                .temperature(0.7)
                .timeout(Duration.ofSeconds(60))
                .logRequests(true)
                .logResponses(true)
                .build();
    }
}