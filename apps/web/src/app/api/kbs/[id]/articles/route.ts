import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { processAndSaveEmbeddings } from "@/lib/embeddings";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const kbId = params.id;

    const kb = await db.knowledgeBase.findUnique({
      where: { id: kbId, ownerId: user.id },
    });

    if (!kb) {
      return NextResponse.json(
        { error: "Knowledge base not found or forbidden" },
        { status: 404 }
      );
    }

    const articles = await db.article.findMany({
      where: { knowledgeBaseId: kbId },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json(articles);
  } catch (error) {
    console.error("Error fetching articles:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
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

    const kbId = params.id;

    const kb = await db.knowledgeBase.findUnique({
      where: { id: kbId, ownerId: user.id },
    });

    if (!kb) {
      return NextResponse.json(
        { error: "Knowledge base not found or forbidden" },
        { status: 404 }
      );
    }

     const body = await req.json();
     const { title, content, summary, tags, type, embeddingConfig } = body;
 
     if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    const validTypes = ["TEXT", "MARKDOWN", "IMAGE", "WEB_CLIP"];
    const articleType = type && validTypes.includes(type) ? type as any : "TEXT";

    const article = await db.article.create({
      data: {
        title,
        content,
        summary: summary || null,
        tags: tags || [],
        type: articleType,
        knowledgeBaseId: kbId,
      },
    });

    // 触发向量化流程（异步进行，不阻塞请求响应时间）
     // 触发向量化流程（异步进行，不阻塞HTTP响应）
     processAndSaveEmbeddings(content, kbId, article.id, "article", {
       title,
       summary,
       tags,
     }, embeddingConfig).catch(err => console.error("Background embedding failed:", err));
 
    return NextResponse.json(article, { status: 201 });
  } catch (error) {
    console.error("Error creating article:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
