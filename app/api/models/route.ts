import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const response = await fetch("https://api.openai.com/v1/models", {
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }

    const data = await response.json()

    // 过滤出聊天模型
    const chatModels = data.data.filter((model: any) => model.id.includes("gpt")).map((model: any) => model.id)

    return NextResponse.json({ models: chatModels })
  } catch (error) {
    console.error("Models API error:", error)

    // 返回默认模型列表
    return NextResponse.json({
      models: ["gpt-3.5-turbo", "gpt-4", "gpt-4-turbo"],
    })
  }
}
