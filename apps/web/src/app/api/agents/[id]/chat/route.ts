import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { OpenAIEmbeddings } from "@langchain/openai";
import { ChatOpenAI } from "@langchain/openai";

const embeddings = new OpenAIEmbeddings({
  modelName: "text-embedding-3-small",
  openAIApiKey: process.env.OPENAI_API_KEY,
  configuration: { baseURL: process.env.OPENAI_BASE_URL },
});

function getToolsResult(toolName: string, params: Record<string, string>): string {
  switch (toolName) {
    case "current_time":
      return new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" });
    case "calculator":
      try {
        const result = eval(params.expression);
        return String(result);
      } catch {
        return "计算表达式无效";
      }
    case "weather":
      return "功能开发中...";
    default:
      return "未知工具";
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const agent = await db.agent.findFirst({
      where: {
        id: params.id,
        OR: [{ userId: user.id }, { isPublic: true }],
      },
      include: {
        llmConfig: true,
        knowledgeBases: true,
      },
    });

    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const { message, history = [] } = await req.json();
    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const kbIds = agent.knowledgeBases.map(kb => kb.id);
    let relevantDocs: any[] = [];
    let sources: any[] = [];

    if (kbIds.length > 0) {
      const queryVectorArray = await embeddings.embedQuery(message);
      const queryVector = `[${queryVectorArray.join(",")}]`;

      relevantDocs = await db.$queryRawUnsafe(`
        SELECT e.id, e.content, e.metadata
        FROM "Embedding" e
        WHERE e."knowledgeBaseId" IN (${kbIds.map(id => `'${id}'`).join(",")})
        ORDER BY e.embedding <=> $1::vector
        LIMIT 5;
      `, queryVector);

      sources = relevantDocs.map(doc => ({
        id: doc.id,
        content: doc.content.substring(0, 200),
        ...(doc.metadata as object)
      }));
    }

    let llm: ChatOpenAI;
    if (agent.llmConfig) {
      llm = new ChatOpenAI({
        modelName: agent.llmConfig.model,
        openAIApiKey: agent.llmConfig.apiKey,
        configuration: { baseURL: agent.llmConfig.baseUrl },
        temperature: 0.7,
        streaming: true,
      });
    } else {
      llm = new ChatOpenAI({
        modelName: process.env.LLM_MODEL || "gpt-4o-mini",
        openAIApiKey: process.env.OPENAI_API_KEY,
        configuration: { baseURL: process.env.OPENAI_BASE_URL },
        temperature: 0.7,
        streaming: true,
      });
    }

    const context = relevantDocs.length > 0 
      ? relevantDocs.map(doc => doc.content).join("\n\n---\n\n")
      : "（用户未关联知识库，仅使用 Agent 自身的对话能力）";

    const systemPrompt = agent.systemPrompt || `你是一个智能助手。
当前 Agent: ${agent.name}
${agent.description ? `描述: ${agent.description}` : ""}

${context ? `关联知识库上下文:\n${context}` : ""}

回答要求：
1. 只根据提供的上下文回答，不要编造信息
2. 如果有相关来源，可以提及
3. 回答要简洁清晰`;

    const messages = [
      { role: "system" as const, content: systemPrompt },
      ...history.map((h: { role: string; content: string }) => ({ role: h.role as "user" | "assistant", content: h.content })),
      { role: "user" as const, content: message }
    ];

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const stream = await llm.stream(messages);
          for await (const chunk of stream) {
            const content = chunk.content || "";
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`));
          }
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ sources })}\n\n`));
          controller.close();
        } catch (error) {
          console.error("Stream error:", error);
          controller.error(error);
        }
      },
    });

    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });

  } catch (error) {
    console.error("Agent chat error:", error);
    return NextResponse.json({ error: "Chat failed" }, { status: 500 });
  }
}