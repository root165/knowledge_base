import { extractArticle } from './extract';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractContent') {
    const content = extractArticle();
    sendResponse(content);
  }
  return true;
});

console.log('Knowledge Base Clipper: Content script loaded');