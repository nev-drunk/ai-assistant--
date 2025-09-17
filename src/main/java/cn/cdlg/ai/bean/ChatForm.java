package cn.cdlg.ai.bean;

import lombok.Data;

@Data
public class ChatForm {
    private Long memoryId;
    private String message;
    private String model;
}
