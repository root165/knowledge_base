import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const includePublic = searchParams.get("includePublic") === "true";

    const whereClause = includePublic 
      ? { OR: [{ userId: user.id }, { isPublic: true }] }
      : { userId: user.id };

    const agents = await db.agent.findMany({
      where: whereClause,
      include: {
        llmConfig: true,
        knowledgeBases: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(agents);
  } catch (error) {
    console.error("Error fetching agents:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, description, systemPrompt, llmConfigId, knowledgeBaseIds, isPublic, tools } = body;

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const agent = await db.agent.create({
      data: {
        name,
        description: description || null,
        systemPrompt: systemPrompt || null,
        llmConfigId: llmConfigId || null,
        ...(knowledgeBaseIds && knowledgeBaseIds.length > 0 
          ? { knowledgeBases: { connect: knowledgeBaseIds.map((id: string) => ({ id })) } }
          : {}),
        isPublic: isPublic || false,
        userId: user.id,
      },
      include: {
        llmConfig: true,
        knowledgeBases: true,
      },
    });

    return NextResponse.json(agent, { status: 201 });
  } catch (error) {
    console.error("Error creating agent:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}