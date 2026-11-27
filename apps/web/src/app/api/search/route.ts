import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { OpenAIEmbeddings } from "@langchain/openai";

const embeddings = new OpenAIEmbeddings({
  modelName: "text-embedding-3-small",
  openAIApiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: process.env.OPENAI_BASE_URL,
  }
});

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { query, knowledgeBaseIds, limit = 10, mode = "hybrid" } = body;

    if (!query) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    // 验证这些知识库是否属于当前用户
    let kbFilter = "";
    if (knowledgeBaseIds && knowledgeBaseIds.length > 0) {
      const validKbs = await db.knowledgeBase.findMany({
        where: {
          id: { in: knowledgeBaseIds },
          ownerId: user.id
        }
      });
      const validIds = validKbs.map(kb => kb.id);
      if (validIds.length === 0) {
        return NextResponse.json({ results: [] });
      }
      
      kbFilter = `AND e."knowledgeBaseId" IN (${validIds.map(id => `'${id}'`).join(",")})`;
    } else {
      // 如果没有指定，默认搜索属于用户的全部知识库
      const userKbs = await db.knowledgeBase.findMany({
        where: { ownerId: user.id }
      });
      if (userKbs.length === 0) {
         return NextResponse.json({ results: [] });
      }
      const kbIds = userKbs.map(kb => kb.id);
      kbFilter = `AND e."knowledgeBaseId" IN (${kbIds.map(id => `'${id}'`).join(",")})`;
    }

    let results = [];

    // 语义搜索（通过 pgvector <-> 余弦相似度或者 <=> 余弦距离）
    if (mode === "semantic" || mode === "hybrid") {
      // 1. 将查询转为向量
      const queryVectorArray = await embeddings.embedQuery(query);
      const queryVector = `[${queryVectorArray.join(",")}]`;

      // 2. 向量查询
      // 这里返回最近的 limit 条记录，<=> 表示 余弦距离 (Cosine Distance)
      results = await db.$queryRawUnsafe<any[]>(`
        SELECT 
          e.id, 
          e."sourceId", 
          e."sourceType",
          e."content", 
          e."metadata",
          e."knowledgeBaseId",
          1 - (e.embedding <=> $1::vector) as similarity
        FROM "Embedding" e
        WHERE 1=1 ${kbFilter}
        ORDER BY e.embedding <=> $1::vector
        LIMIT $2;
      `, queryVector, limit);
    }
    
    // TODO: 实现 keyword mode 的 to_tsvector 全文检索，以及 hybrid 的 RRF(Reciprocal Rank Fusion)
    // 现阶段暂时以 Semantic 返回（MVP）

    return NextResponse.json({
      query,
      results: results.map((r: any) => ({
        id: r.id,
        sourceId: r.sourceId,
        sourceType: r.sourceType,
        content: r.content,
        metadata: r.metadata,
        knowledgeBaseId: r.knowledgeBaseId,
        similarity: r.similarity
      }))
    });

  } catch (error) {
    console.error("Search API Error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
