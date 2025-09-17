package cn.cdlg.ai.controller;

import cn.cdlg.ai.XiaozhiAgentFactory;
import cn.cdlg.ai.assistant.XiaozhiAgent;
import cn.cdlg.ai.bean.ChatForm;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;

@Tag(name="小智法律助手")
@RestController
@RequestMapping("/xiaozhi")
public class XiaozhiController {

    @Autowired
    private XiaozhiAgentFactory xiaozhiAgentFactory;

        @Operation(summary = "对话")
        @PostMapping(value = "/chat", produces = "text/stream;charset=utf-8")
        public Flux<String> chat(@RequestBody ChatForm chatForm) {

            String modelName = chatForm.getModel();
            XiaozhiAgent agent = xiaozhiAgentFactory.create(modelName);

            // 根据模型添加身份强化提醒
            String identityReminder = getModelIdentityReminder(modelName);
            String enhancedMessage = identityReminder + chatForm.getMessage();

            return agent.chat(chatForm.getMemoryId(), enhancedMessage);
        }

    private String getModelIdentityReminder(String modelName) {
        switch(modelName) {
            case "deepseek-chat":
                return "【当前模型：DeepSeek】";
            case "myQwenStreamingChatModel":
                return "【当前模型：通义千问】";
            default:
                return "【当前模型：未知】";
        }
    }
}
