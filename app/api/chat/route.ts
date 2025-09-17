import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { messages, model, temperature, max_tokens } = body

    // 示例：调用OpenAI API
    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: model || "gpt-3.5-turbo",
        messages,
        temperature: temperature || 0.7,
        max_tokens: max_tokens || 2048,
      }),
    })

    if (!openaiResponse.ok) {
      throw new Error(`OpenAI API error: ${openaiResponse.status}`)
    }

    const data = await openaiResponse.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Chat API error:", error)

    // 开发环境下返回模拟数据
    if (process.env.NODE_ENV === "development") {
      return NextResponse.json({
        choices: [
          {
            message: {
              content: "这是一个模拟的AI回复。请配置正确的API密钥以使用真实的AI服务。",
            },
          },
        ],
      })
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
