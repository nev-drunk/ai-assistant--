"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Settings, Send, Bot, Moon, Sun } from "lucide-react"
import { ChatMessage } from "@/components/chat-message"
import { ChatSettings } from "@/components/chat-settings"
import { useChatApi } from "@/hooks/use-chat-api"

export interface Message {
  id: string
  content: string
  role: "user" | "assistant"
  timestamp: Date
}

export interface ChatConfig {
  model: string
  temperature: number
  maxTokens: number
  systemPrompt: string
  apiEndpoint: string
  apiKey: string
  memoryId?: number
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [isDark, setIsDark] = useState(false)
  const [config, setConfig] = useState<ChatConfig>({
    model: "deepseek-chat",
    temperature: 0.7,
    maxTokens: 2048,
    systemPrompt: "You are a helpful assistant.",
    apiEndpoint: "/xiaozhi/chat",
    apiKey: "",
    memoryId: 0,
  })

  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const { streamMessage } = useChatApi(config)

  // 自动滚动到底部
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages])

  // 主题切换
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [isDark])

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input.trim(),
      role: "user",
      timestamp: new Date(),
    }

    const assistantId = (Date.now() + 1).toString()
    const assistantMessage: Message = {
      id: assistantId,
      content: "",
      role: "assistant",
      timestamp: new Date(),
    }

    // 先把用户消息和一个空的助手消息放入列表，方便后续追加流式内容
    setMessages((prev) => [...prev, userMessage, assistantMessage])
    setInput("")
    setIsLoading(true)

    try {
      await streamMessage(
        [...messages, userMessage],
        (chunk) => {
          // 逐块追加到刚刚创建的助手消息上
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + chunk } : m)),
          )
        },
        config.memoryId,
        config.model
      )
    } catch (error) {
      console.error("发送消息失败:", error)
      // 将错误信息写入到助手消息
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, content: "抱歉，发送消息时出现错误，请稍后重试。" } : m)),
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const clearChat = () => {
    setMessages([])
  }

  return (
    <div className="flex h-screen bg-background">
      {/* 主聊天区域 */}
      <div className="flex-1 flex flex-col">
        {/* 顶部工具栏 */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h1 className="text-xl font-semibold text-foreground">法律小助手</h1>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsDark(!isDark)}
              className="text-muted-foreground hover:text-foreground"
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowSettings(!showSettings)}
              className="text-muted-foreground hover:text-foreground"
            >
              <Settings className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* 消息区域 */}
        <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
          <div className="space-y-4 max-w-4xl mx-auto">
            {messages.length === 0 ? (
              <div className="text-center text-muted-foreground py-12">
                <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg mb-2">开始对话</p>
                <p className="text-sm">输入消息开始与AI助手聊天</p>
              </div>
            ) : (
              messages.map((message) => <ChatMessage key={message.id} message={message} />)
            )}
            {isLoading && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Bot className="h-5 w-5" />
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* 输入区域 */}
        <div className="p-4 border-t border-border">
          <div className="max-w-4xl mx-auto">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="输入消息..."
                className="flex-1"
                disabled={isLoading}
              />
              <Button onClick={handleSendMessage} disabled={!input.trim() || isLoading} size="icon">
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex justify-between items-center mt-2 text-xs text-muted-foreground">
              <span>按 Enter 发送，Shift + Enter 换行</span>
              {messages.length > 0 && (
                <Button variant="ghost" size="sm" onClick={clearChat} className="text-xs">
                  清空对话
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 设置面板 */}
      {showSettings && (
        <ChatSettings config={config} onConfigChange={setConfig} onClose={() => setShowSettings(false)} />
      )}
    </div>
  )
}
