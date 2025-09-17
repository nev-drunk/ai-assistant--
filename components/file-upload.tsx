"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Upload, File, X, CheckCircle, AlertCircle } from "lucide-react"
import { useChatApi } from "@/hooks/use-chat-api"
import type { ChatConfig } from "@/app/page"

interface FileUploadProps {
  config: ChatConfig
  onUploadComplete?: (result: { successCount: number; failCount: number }) => void
}

export function FileUpload({ config, onUploadComplete }: FileUploadProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState<{
    successCount: number
    failCount: number
    supportedFormats: string[]
  } | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const { uploadKnowledge } = useChatApi(config)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      setSelectedFiles(Array.from(files))
      setUploadResult(null)
    }
  }

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return

    setUploading(true)
    try {
      const fileList = new DataTransfer()
      selectedFiles.forEach((file) => fileList.items.add(file))

      const result = await uploadKnowledge(fileList.files)
      setUploadResult(result)
      onUploadComplete?.(result)

      // Clear selected files after successful upload
      if (result.successCount > 0) {
        setSelectedFiles([])
        if (fileInputRef.current) {
          fileInputRef.current.value = ""
        }
      }
    } catch (error) {
      console.error("上传失败:", error)
    } finally {
      setUploading(false)
    }
  }

  const removeFile = (index: number) => {
    setSelectedFiles((files) => files.filter((_, i) => i !== index))
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  return (
    <div className="space-y-4">
      <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
        <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
        <p className="text-sm text-muted-foreground mb-2">点击选择文件或拖拽文件到此处</p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileSelect}
          className="hidden"
          accept=".txt,.pdf,.doc,.docx,.md"
        />
        <Button variant="outline" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
          选择文件
        </Button>
      </div>

      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium">已选择的文件:</h4>
          {selectedFiles.map((file, index) => (
            <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
              <div className="flex items-center gap-2">
                <File className="h-4 w-4" />
                <span className="text-sm">{file.name}</span>
                <span className="text-xs text-muted-foreground">({formatFileSize(file.size)})</span>
              </div>
              <Button variant="ghost" size="sm" onClick={() => removeFile(index)} disabled={uploading}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}

          <Button onClick={handleUpload} disabled={uploading || selectedFiles.length === 0} className="w-full">
            {uploading ? "上传中..." : `上传 ${selectedFiles.length} 个文件`}
          </Button>
        </div>
      )}

      {uploadResult && (
        <div className="p-4 bg-muted rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            {uploadResult.failCount === 0 ? (
              <CheckCircle className="h-5 w-5 text-green-500" />
            ) : (
              <AlertCircle className="h-5 w-5 text-yellow-500" />
            )}
            <span className="font-medium">上传结果</span>
          </div>
          <div className="text-sm space-y-1">
            <p>成功: {uploadResult.successCount} 个文件</p>
            <p>失败: {uploadResult.failCount} 个文件</p>
            {uploadResult.supportedFormats.length > 0 && <p>支持的格式: {uploadResult.supportedFormats.join(", ")}</p>}
          </div>
        </div>
      )}
    </div>
  )
}
