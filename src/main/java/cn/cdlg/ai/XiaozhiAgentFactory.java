package cn.cdlg.ai;

import cn.cdlg.ai.assistant.XiaozhiAgent;
import dev.langchain4j.memory.chat.ChatMemoryProvider;
import dev.langchain4j.model.chat.StreamingChatLanguageModel;
import dev.langchain4j.rag.content.retriever.ContentRetriever;
import dev.langchain4j.service.AiServices; // 使用这个公共API
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationContext;
import org.springframework.stereotype.Component;

@Component
public class XiaozhiAgentFactory {

    @Autowired
    private ApplicationContext context;

    @Autowired
    private ChatMemoryProvider chatMemoryProviderXiaozhi;

    @Autowired
    private ContentRetriever contentRetrieverXiaozhi;

    public XiaozhiAgent create(String modelBeanName) {
        // 1. 取出对应的模型 Bean
        StreamingChatLanguageModel model =
                context.getBean(modelBeanName, StreamingChatLanguageModel.class);

        // 2. 用 AiServices.builder 动态生成代理
        return AiServices.builder(XiaozhiAgent.class)
                .streamingChatLanguageModel(model)
                .chatMemoryProvider(chatMemoryProviderXiaozhi)
                .contentRetriever(contentRetrieverXiaozhi)
                .build();
    }
}