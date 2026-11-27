import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const configs = await db.lLMConfig.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(configs);
  } catch (error) {
    console.error("Error fetching LLM configs:", error);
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
    const { name, provider, category, baseUrl, apiKey, model, isDefault } = body;

    if (!name || !provider || !baseUrl || !apiKey || !model) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (isDefault) {
      await db.lLMConfig.updateMany({
        where: { userId: user.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    const config = await db.lLMConfig.create({
      data: {
        name,
        provider,
        category: category || "foreign",
        baseUrl,
        apiKey,
        model,
        isDefault: isDefault || false,
        userId: user.id,
      },
    });

    return NextResponse.json(config, { status: 201 });
  } catch (error) {
    console.error("Error creating LLM config:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}