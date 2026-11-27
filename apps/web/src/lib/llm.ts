import { ChatOpenAI } from "@langchain/openai";

export interface LLMConfig {
  id: string;
  name: string;
  provider: string;
  category: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  isDefault: boolean;
}

export function createLLMClient(config: LLMConfig): ChatOpenAI {
  return new ChatOpenAI({
    modelName: config.model,
    openAIApiKey: config.apiKey,
    configuration: {
      baseURL: config.baseUrl,
    },
    temperature: 0.7,
    streaming: true,
  });
}

export function createEmbeddingClient(config?: LLMConfig): any {
  const embeddingConfig = config || {
    baseUrl: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
    apiKey: process.env.OPENAI_API_KEY || "",
  };

  return new (require("@langchain/openai").OpenAIEmbeddings)({
    modelName: "text-embedding-3-small",
    openAIApiKey: embeddingConfig.apiKey,
    configuration: {
      baseURL: embeddingConfig.baseUrl,
    },
  });
}

export const PROVIDER_OPTIONS = [
  { value: "openai", label: "OpenAI", category: "foreign" },
  { value: "anthropic", label: "Anthropic (Claude)", category: "foreign" },
  { value: "google", label: "Google (Gemini)", category: "foreign" },
  { value: "moonshot", label: "Moonshot (Kimi)", category: "domestic" },
  { value: "zhipu", label: "Zhipu (GLM)", category: "domestic" },
  { value: "qwen", label: "Qwen (通义千问)", category: "domestic" },
  { value: "deepseek", label: "DeepSeek", category: "domestic" },
  { value: "baichuan", label: "百川智能", category: "domestic" },
  { value: "ollama", label: "Ollama (本地)", category: "local" },
  { value: "custom", label: "自定义", category: "custom" },
];

export function getProviderBaseUrl(provider: string): string {
  const defaults: Record<string, string> = {
    openai: "https://api.openai.com/v1",
    anthropic: "https://api.anthropic.com",
    google: "https://generativelanguage.googleapis.com/v1",
    moonshot: "https://api.moonshot.cn/v1",
    zhipu: "https://open.bigmodel.cn/api/paas/v4",
    qwen: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    deepseek: "https://api.deepseek.com/v1",
    baichuan: "https://api.baichuan-ai.com/v1",
    ollama: "http://localhost:11434",
  };
  return defaults[provider] || "";
}

export function getProviderModels(provider: string): string[] {
  const models: Record<string, string[]> = {
    openai: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"],
    anthropic: ["claude-3-5-sonnet-20241022", "claude-3-opus-20240229", "claude-3-haiku-20240307"],
    google: ["gemini-1.5-pro", "gemini-1.5-flash", "gemini-1.0-pro"],
    moonshot: ["kimi-pro", "kimi-pro-128k", "kimi-normal"],
    zhipu: ["glm-4", "glm-4-flash", "glm-3-turbo"],
    qwen: ["qwen-turbo", "qwen-plus", "qwen-max"],
    deepseek: ["deepseek-chat", "deepseek-coder"],
    baichuan: ["baichuan4", "baichuan3-turbo"],
    ollama: ["llama2", "mistral", "codellama"],
  };
  return models[provider] || [];
}