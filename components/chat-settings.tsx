"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X } from "lucide-react"
import type { ChatConfig } from "@/app/page"
import { FileUpload } from "./file-upload"

interface ChatSettingsProps {
  config: ChatConfig
  onConfigChange: (config: ChatConfig) => void
  onClose: () => void
}

export function ChatSettings({ config, onConfigChange, onClose }: ChatSettingsProps) {
  const updateConfig = (key: keyof ChatConfig, value: any) => {
    onConfigChange({ ...config, [key]: value })
  }

  return (
    <div className="w-80 border-l border-border bg-background">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">聊天设置</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-6 max-h-[calc(100vh-80px)] overflow-y-auto">
        <div className="space-y-2">
          <h3 className="text-sm font-medium">知识库管理</h3>
          <FileUpload
            config={config}
            onUploadComplete={(result) => {
              console.log("上传完成:", result)
            }}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="memoryId">对话记忆ID</Label>
          <Input
            id="memoryId"
            type="number"
            value={config.memoryId || 0}
            onChange={(e) => updateConfig("memoryId", Number.parseInt(e.target.value) || 0)}
            placeholder="0"
            min={0}
          />
          <p className="text-xs text-muted-foreground">设置为0使用新对话，其他数字继续已有对话</p>
        </div>

        {/* 模型选择 */}
        <div className="space-y-2">
          <Label htmlFor="model">AI 模型</Label>
          <Select value={config.model} onValueChange={(value) => updateConfig("model", value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="myQwenStreamingChatModel">QwenStreamingChatModel</SelectItem>
              <SelectItem value="deepseek-chat">deepseek-chat</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 温度设置 */}
        <div className="space-y-2">
          <Label>创造性 (Temperature): {config.temperature}</Label>
          <Slider
            value={[config.temperature]}
            onValueChange={([value]) => updateConfig("temperature", value)}
            max={2}
            min={0}
            step={0.1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>保守</span>
            <span>创造</span>
          </div>
        </div>

        {/* 最大令牌数 */}
        <div className="space-y-2">
          <Label htmlFor="maxTokens">最大令牌数</Label>
          <Input
            id="maxTokens"
            type="number"
            value={config.maxTokens}
            onChange={(e) => updateConfig("maxTokens", Number.parseInt(e.target.value))}
            min={1}
            max={4096}
          />
        </div>

        {/* 系统提示词 */}
        <div className="space-y-2">
          <Label htmlFor="systemPrompt">系统提示词</Label>
          <Textarea
            id="systemPrompt"
            value={config.systemPrompt}
            onChange={(e) => updateConfig("systemPrompt", e.target.value)}
            placeholder="设置AI的角色和行为..."
            rows={3}
          />
        </div>

        {/* API 配置 */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium">API 配置</h3>

          <div className="space-y-2">
            <Label htmlFor="apiEndpoint">API 端点</Label>
            <Input
              id="apiEndpoint"
              value={config.apiEndpoint}
              onChange={(e) => updateConfig("apiEndpoint", e.target.value)}
              placeholder="/xiaozhi/chat"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="apiKey">API 密钥</Label>
            <Input
              id="apiKey"
              type="password"
              value={config.apiKey}
              onChange={(e) => updateConfig("apiKey", e.target.value)}
              placeholder="输入你的API密钥..."
            />
          </div>
        </div>

        {/* 重置按钮 */}
        <Button
          variant="outline"
          onClick={() => {
            onConfigChange({
              model: "deepseek-chat",
              temperature: 0.7,
              maxTokens: 2048,
              systemPrompt: "You are a helpful assistant.",
              apiEndpoint: "/xiaozhi/chat",
              apiKey: "",
              memoryId: 0,
            })
          }}
          className="w-full"
        >
          重置为默认设置
        </Button>
      </div>
    </div>
  )
}
