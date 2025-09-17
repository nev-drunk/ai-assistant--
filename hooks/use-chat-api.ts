"use client"

import { useState } from "react"
import type { ChatConfig, Message } from "@/app/page"

export function useChatApi(config: ChatConfig) {
  const [isLoading, setIsLoading] = useState(false)

  const sendMessage = async (messages: Message[], memoryId?: number, model?: string): Promise<string> => {
    setIsLoading(true)

    try {
      const lastMessage = messages[messages.length - 1]

      const response = await fetch("http://localhost:8081/xiaozhi/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          memoryId: memoryId || 1,
          message: lastMessage.content,
          model: model || "deepseek-chat"
        }),
      })

      if (!response.ok) {
        throw new Error(`API请求失败: ${response.status}`)
      }

      // Handle streaming response
      if (response.headers.get("content-type")?.includes("text/stream")) {
        const reader = response.body?.getReader()
        const decoder = new TextDecoder()
        let result = ""

        if (reader) {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            const chunk = decoder.decode(value, { stream: true })
            result += chunk
          }
        }

        return result
      } else {
        // Handle regular JSON response
        const data = await response.json()
        return data.content || data.message || "无响应内容"
      }
    } catch (error) {
      console.error("API调用错误:", error)

      // 开发环境下的模拟响应
      if (process.env.NODE_ENV === "development") {
        await new Promise((resolve) => setTimeout(resolve, 1000))
        return `这是一个模拟回复。你说: "${messages[messages.length - 1]?.content}"`
      }

      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const streamMessage = async (
    messages: Message[],
    onChunk: (chunk: string) => void,
    memoryId?: number,
    model?: string
  ): Promise<void> => {
    setIsLoading(true)

    try {
      const lastMessage = messages[messages.length - 1]

      const response = await fetch("http://localhost:8081/xiaozhi/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          memoryId: memoryId || 1,
          message: lastMessage.content,
          model: model || "deepseek-chat"
        }),
      })

      if (!response.ok) {
        throw new Error(`API请求失败: ${response.status}`)
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          onChunk(chunk)
        }
      }
    } catch (error) {
      console.error("流式API调用错误:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const uploadKnowledge = async (
    files: FileList,
  ): Promise<{
    successCount: number
    failCount: number
    supportedFormats: string[]
  }> => {
    try {
      const formData = new FormData()

      // Add all files to FormData
      Array.from(files).forEach((file) => {
        formData.append("files", file)
      })

      const response = await fetch("http://localhost:8081/api/knowledge/upload", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (data.code === 200) {
        return data.data
      } else {
        throw new Error(data.message || "上传失败")
      }
    } catch (error) {
      console.error("文件上传错误:", error)
      throw error
    }
  }

  return {
    sendMessage,
    streamMessage,
    uploadKnowledge
  }
}
