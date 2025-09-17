import { Card } from "@/components/ui/card"
import { User, Bot } from "lucide-react"
import type { Message } from "@/app/page"
import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"

interface ChatMessageProps {
  message: Message
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user"

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center">
          <Bot className="h-4 w-4 text-primary-foreground" />
        </div>
      )}

      <div className={`max-w-[70%] ${isUser ? "order-first" : ""}`}>
        <Card
          className={`p-3 ${isUser ? "bg-primary text-primary-foreground ml-auto" : "bg-card text-card-foreground"}`}
        >
          <div className="text-sm leading-relaxed prose prose-sm max-w-none dark:prose-invert">
            {(() => {
              const markdownComponents: Components = {
                code({ inline, className, children }: any) {
                  if (inline) {
                    return <code className={className}>{children}</code>
                  }
                  return (
                    <pre className={className}>
                      <code>{children}</code>
                    </pre>
                  )
                },
                a({ children, ...props }: any) {
                  return (
                    <a className="underline underline-offset-4" rel="noreferrer" target="_blank" {...props}>
                      {children}
                    </a>
                  )
                },
                table({ children }: any) {
                  return (
                    <div className="overflow-x-auto">
                      <table>{children}</table>
                    </div>
                  )
                },
              }
              return (
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                  {message.content}
                </ReactMarkdown>
              )
            })()}
          </div>
        </Card>
        <div className={`text-xs text-muted-foreground mt-1 ${isUser ? "text-right" : "text-left"}`}>
          {message.timestamp.toLocaleTimeString("zh-CN", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      </div>

      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
          <User className="h-4 w-4 text-secondary-foreground" />
        </div>
      )}
    </div>
  )
}
