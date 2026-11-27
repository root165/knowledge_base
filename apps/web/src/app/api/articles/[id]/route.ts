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

    const articleId = params.id;

    // Fetch the article with its KB to check ownership
    const article = await db.article.findUnique({
      where: { id: articleId },
      include: {
        knowledgeBase: true,
        attachments: true,
      },
    });

    if (!article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    if (article.knowledgeBase.ownerId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(article);
  } catch (error) {
    console.error("Error fetching article:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const articleId = params.id;

    // Fetch the article to check ownership
    const existingArticle = await db.article.findUnique({
      where: { id: articleId },
      include: { knowledgeBase: true },
    });

    if (!existingArticle) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    if (existingArticle.knowledgeBase.ownerId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { title, content, summary, tags, type } = body;

    // Update article
    const updatedArticle = await db.article.update({
      where: { id: articleId },
      data: {
        title: title !== undefined ? title : undefined,
        content: content !== undefined ? content : undefined,
        summary: summary !== undefined ? summary : undefined,
        tags: tags !== undefined ? tags : undefined,
        type: type !== undefined ? type : undefined,
      },
    });

    // 如果更新了正文，重新触发向量化流程（异步进行）
    if (content !== undefined || title !== undefined) {
      processAndSaveEmbeddings(
        updatedArticle.content,
        updatedArticle.knowledgeBaseId,
        updatedArticle.id,
        "article",
        {
          title: updatedArticle.title,
          summary: updatedArticle.summary,
          tags: updatedArticle.tags,
        }
      ).catch(err => console.error("Background embedding failed:", err));
    }

    return NextResponse.json(updatedArticle);
  } catch (error) {
    console.error("Error updating article:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const articleId = params.id;

    // Fetch the article to check ownership
    const existingArticle = await db.article.findUnique({
      where: { id: articleId },
      include: { knowledgeBase: true },
    });

    if (!existingArticle) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    if (existingArticle.knowledgeBase.ownerId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 清理该文章对应的向量（级联删除，但保守起见可以显式调用或在数据库端配好外键）
    await db.embedding.deleteMany({
      where: { sourceId: articleId },
    });

    // Delete the article
    await db.article.delete({
      where: { id: articleId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting article:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
