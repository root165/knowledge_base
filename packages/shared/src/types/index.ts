export interface User {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface KnowledgeBase {
  id: string;
  name: string;
  description?: string;
  category?: string;
  icon?: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Article {
  id: string;
  title: string;
  content: string;
  summary?: string;
  tags: string[];
  type: ArticleType;
  knowledgeBaseId: string;
  createdAt: Date;
  updatedAt: Date;
}

export type ArticleType = "TEXT" | "MARKDOWN" | "IMAGE" | "WEB_CLIP";

export interface Attachment {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  size: number;
  articleId: string;
  createdAt: Date;
}

export interface Embedding {
  id: string;
  knowledgeBaseId: string;
  sourceType: "article" | "web_clip" | "file";
  sourceId: string;
  content: string;
  embedding: number[];
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export interface LLMConfig {
  id: string;
  name: string;
  provider: LLMProvider;
  category: "domestic" | "foreign" | "local" | "custom";
  baseUrl: string;
  apiKey: string;
  model: string;
  isDefault: boolean;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export type LLMProvider = 
  | "openai" 
  | "anthropic" 
  | "google" 
  | "moonshot" 
  | "zhipu" 
  | "qwen" 
  | "deepseek" 
  | "baichuan" 
  | "ollama" 
  | "custom";

export interface Agent {
  id: string;
  name: string;
  description?: string;
  systemPrompt?: string;
  llmConfigId?: string;
  llmConfig?: LLMConfig;
  userId: string;
  knowledgeBases: KnowledgeBase[];
  tools?: AgentTools;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AgentTools {
  current_time?: boolean;
  calculator?: boolean;
  weather?: boolean;
  web_search?: boolean;
}

export interface ChatSession {
  id: string;
  title?: string;
  agentId?: string;
  userId: string;
  knowledgeBaseIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  sources?: Array<{ id: string; content: string }>;
  sessionId: string;
  createdAt: Date;
}

export interface SearchResult {
  id: string;
  sourceId: string;
  sourceType: string;
  content: string;
  metadata: Record<string, unknown>;
  knowledgeBaseId: string;
  similarity: number;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}