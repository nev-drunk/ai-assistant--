import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization")

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ valid: false }, { status: 401 })
    }

    const apiKey = authHeader.substring(7)

    // 验证API密钥 - 这里以OpenAI为例
    const response = await fetch("https://api.openai.com/v1/models", {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    })

    return NextResponse.json({ valid: response.ok })
  } catch (error) {
    console.error("Validation error:", error)
    return NextResponse.json({ valid: false }, { status: 500 })
  }
}
