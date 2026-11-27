import { OpenAIEmbeddings } from "@langchain/openai";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { db } from "./db";

/**
 * 动态生成 Embeddings 客户端。
 * 可根据不同 embedding 提供商扩展此方法（例如 bge, ernie 等）。
 */
export function getEmbeddingsClient(opts: {
  modelName: string;
  apiKey: string;
  baseURL?: string;
  provider?: "openai"; // | "bge" | "ernie" 后续可扩展
}) {
  if (!opts.modelName || !opts.apiKey) {
    throw new Error("Embedding modelName 与 apiKey 必须传入");
  }
  if (opts.provider === "openai" || !opts.provider) {
    return new OpenAIEmbeddings({
      modelName: opts.modelName,
      openAIApiKey: opts.apiKey,
      configuration: opts.baseURL ? { baseURL: opts.baseURL } : undefined,
    });
  }
  // 其它模型可在此扩展
  // if (opts.provider === "bge") { ... }
  // if (opts.provider === "ernie") { ... }
  throw new Error("当前仅支持 openai provider，如需扩展其它源请实现适配器");
}

const textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 200,
});

/**
 * 将内容分块、向量化，并存入 pgvector，embeddingConfig 支持用户级模型与 KEY。
 * @param content 主要内容
 * @param knowledgeBaseId 知识库 ID
 * @param sourceId 源文档/片段 ID
 * @param sourceType 来源类型
 * @param metadata 元信息（如标题等）
 * @param embeddingConfig {modelName, apiKey, baseURL [, provider]}
 */
export async function processAndSaveEmbeddings(
  content: string,
  knowledgeBaseId: string,
  sourceId: string,
  sourceType: string = "article",
  metadata: Record<string, any> = {},
  embeddingConfig: {
    modelName: string;
    apiKey: string;
    baseURL?: string;
    provider?: string;
  }
) {
  await db.embedding.deleteMany({ where: { sourceId, sourceType } });
  if (!content || content.trim() === "") return;

  // 1. 文本净化+分块
  const plainText = content.replace(/<[^>]*>?/gm, " ").trim();
  const docs = await textSplitter.createDocuments([plainText], [metadata]);
  if (docs.length === 0) return;
  const texts = docs.map((doc) => doc.pageContent);

  // 2. 按传入 embeddingConfig 创建 Embedding 客户端
  const embeddings = getEmbeddingsClient(embeddingConfig);
  const vectorArray = await embeddings.embedDocuments(texts);

  // 3. 存入 pgvector
  for (let i = 0; i < docs.length; i++) {
    const textChunk = docs[i].pageContent;
    const vector = vectorArray[i];
    const vectorString = `[${vector.join(",")}]`;
    const metaJson = JSON.stringify(docs[i].metadata || {});

    await db.$executeRaw`
      INSERT INTO "Embedding" ("id", "knowledgeBaseId", "sourceType", "sourceId", "content", "embedding", "metadata", "createdAt")
      VALUES (
        gen_random_uuid()::text,
        ${knowledgeBaseId},
        ${sourceType},
        ${sourceId},
        ${textChunk},
        ${vectorString}::vector,
        ${metaJson}::jsonb,
        NOW()
      )
    `;
  }
}
