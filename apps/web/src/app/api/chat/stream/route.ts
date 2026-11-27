import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { OpenAIEmbeddings } from "@langchain/openai";
import { ChatOpenAI } from "@langchain/openai";

const embeddings = new OpenAIEmbeddings({
  modelName: "text-embedding-3-small",
  openAIApiKey: process.env.OPENAI_API_KEY,
  configuration: { baseURL: process.env.OPENAI_BASE_URL },
  timeout: 15000,
});

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message, history = [], llmConfigId } = await req.json();
    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const userKbs = await db.knowledgeBase.findMany({
      where: { ownerId: user.id },
    });
    
    if (userKbs.length === 0) {
      return NextResponse.json({ 
        answer: "请先创建一个知识库并添加一些文档。",
        sources: [] 
      });
    }

    const kbIds = userKbs.map(kb => kb.id);
    
    let queryVector = "";
    try {
      const queryVectorArray = await embeddings.embedQuery(message);
      queryVector = `[${queryVectorArray.join(",")}]`;
    } catch (embedError) {
      console.error("Embedding error:", embedError);
      return NextResponse.json({ 
        error: "向量服务连接失败，请检查 OPENAI_API_KEY 是否配置正确" 
      }, { status: 503 });
    }

    const relevantDocs = await db.$queryRawUnsafe<{
      id: string;
      content: string;
      metadata: Record<string, unknown>;
    }[]>(`
      SELECT e.id, e.content, e.metadata
      FROM "Embedding" e
      WHERE e."knowledgeBaseId" IN (${kbIds.map(id => `'${id}'`).join(",")})
      ORDER BY e.embedding <=> $1::vector
      LIMIT 5;
    `, queryVector);

    const context = relevantDocs.map(doc => doc.content).join("\n\n---\n\n");
    const sources = relevantDocs.map(doc => ({
      id: doc.id,
      content: doc.content.substring(0, 200),
      ...(doc.metadata as object)
    }));

    let llm: ChatOpenAI;
    if (llmConfigId) {
      const config = await db.lLMConfig.findFirst({
        where: { id: llmConfigId, userId: user.id },
      });
      if (config) {
        llm = new ChatOpenAI({
          modelName: config.model,
          openAIApiKey: config.apiKey,
          configuration: { baseURL: config.baseUrl },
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
    } else {
      llm = new ChatOpenAI({
        modelName: process.env.LLM_MODEL || "gpt-4o-mini",
        openAIApiKey: process.env.OPENAI_API_KEY,
        configuration: { baseURL: process.env.OPENAI_BASE_URL },
        temperature: 0.7,
        streaming: true,
      });
    }

    const systemPrompt = `你是一个知识库助手。请根据以下上下文信息回答用户的问题。
如果上下文中没有相关信息，请说明"根据当前知识库没有找到相关信息"。

上下文：
${context}

回答要求：
1. 只根据提供的上下文回答，不要编造信息
2. 如果有相关来源，可以提及
3. 回答要简洁清晰`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...history.map((h: { role: string; content: string }) => ({ role: h.role, content: h.content })),
      { role: "user", content: message }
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
    console.error("Chat API Error:", error);
    return NextResponse.json({ error: "Chat failed" }, { status: 500 });
  }
}