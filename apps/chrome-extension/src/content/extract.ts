/**
 * 网页正文提取器
 * 使用 Readability 风格的算法提取页面主要内容
 */

interface ExtractedContent {
  title: string;
  content: string;
  excerpt: string;
  url: string;
  favicon: string;
}

function extractArticle(): ExtractedContent {
  const title = document.title || '';
  
  // 获取 URL
  const url = window.location.href;
  
  // 获取 favicon
  const favicon = getFavicon();
  
  // 尝试获取文章内容
  let content = '';
  let excerpt = '';
  
  // 方法1: 尝试从 meta 标签获取描述
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    excerpt = metaDesc.getAttribute('content') || '';
  }
  
  // 方法2: 使用 Readability 风格提取
  const article = extractMainContent();
  if (article) {
    content = article.textContent || '';
    if (!excerpt && article.excerpt) {
      excerpt = article.excerpt;
    }
  }
  
  // 清理内容
  content = cleanContent(content);
  
  // 如果没有提取到内容，使用 body
  if (!content || content.length < 100) {
    const body = document.body;
    if (body) {
      content = body.innerText || '';
      content = cleanContent(content);
    }
  }
  
  return {
    title,
    content: content.substring(0, 50000), // 限制长度
    excerpt: excerpt.substring(0, 500),
    url,
    favicon,
  };
}

function getFavicon(): string {
  const link = document.querySelector('link[rel~="icon"]') as HTMLLinkElement;
  if (link?.href) {
    return link.href;
  }
  
  // 尝试默认 favicon 路径
  const url = new URL(window.location.href);
  return `${url.origin}/favicon.ico`;
}

interface ExtractResult {
  textContent: string;
  excerpt: string;
}

function extractMainContent(): ExtractResult | null {
  // 移除脚本和样式
  const scripts = document.querySelectorAll('script, style, nav, header, footer, aside');
  scripts.forEach(el => el.remove());
  
  // 尝试常见的内容容器
  const selectors = [
    'article',
    '[role="main"]',
    'main',
    '.post-content',
    '.article-content',
    '.entry-content',
    '.content',
    '#content',
    '.post',
    '.article',
  ];
  
  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el && el.textContent && el.textContent.length > 200) {
      const text = el.textContent;
      return {
        textContent: text,
        excerpt: text.substring(0, 200).trim() + '...',
      };
    }
  }
  
  return null;
}

function cleanContent(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n+/g, '\n')
    .trim();
}

// 导出给 content script 使用
export { extractArticle, ExtractedContent };
export type { ExtractedContent as PageContent };

// 如果在页面上下文中直接执行
if (typeof window !== 'undefined') {
  (window as any).__extractPageContent = extractArticle;
}