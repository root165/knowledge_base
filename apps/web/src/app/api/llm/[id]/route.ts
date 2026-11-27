import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const config = await db.lLMConfig.findFirst({
      where: { id: params.id, userId: user.id },
    });

    if (!config) {
      return NextResponse.json({ error: "Config not found" }, { status: 404 });
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error("Error fetching LLM config:", error);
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

    const existing = await db.lLMConfig.findFirst({
      where: { id: params.id, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Config not found" }, { status: 404 });
    }

    const body = await req.json();
    const { name, provider, category, baseUrl, apiKey, model, isDefault } = body;

    if (isDefault) {
      await db.lLMConfig.updateMany({
        where: { userId: user.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    const config = await db.lLMConfig.update({
      where: { id: params.id },
      data: {
        ...(name && { name }),
        ...(provider && { provider }),
        ...(category && { category }),
        ...(baseUrl && { baseUrl }),
        ...(apiKey && { apiKey }),
        ...(model && { model }),
        ...(isDefault !== undefined && { isDefault }),
      },
    });

    return NextResponse.json(config);
  } catch (error) {
    console.error("Error updating LLM config:", error);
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

    const existing = await db.lLMConfig.findFirst({
      where: { id: params.id, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Config not found" }, { status: 404 });
    }

    await db.lLMConfig.delete({ where: { id: params.id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting LLM config:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}