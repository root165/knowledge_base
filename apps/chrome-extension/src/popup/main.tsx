import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { Clipboard, Loader2, Check, AlertCircle, BookOpen, Settings } from 'lucide-react';

interface PageContent {
  title: string;
  content: string;
  excerpt: string;
  url: string;
  favicon: string;
}

function Popup() {
  const [pageContent, setPageContent] = useState<PageContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedKB, setSelectedKB] = useState<string>('');
  const [knowledgeBases, setKnowledgeBases] = useState<Array<{id: string, name: string}>>([]);

  useEffect(() => {
    // 获取当前标签页内容
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (tab.id) {
        chrome.tabs.sendMessage(tab.id, { action: 'extractContent' }, (content) => {
          if (content) {
            setPageContent(content as PageContent);
          }
          setLoading(false);
        });
      }
    });
    
    // 获取知识库列表
    fetchKnowledgeBases();
  }, []);

  const fetchKnowledgeBases = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setError('请先在知识库平台登录');
        return;
      }
      
      const res = await fetch('http://localhost:3000/api/kbs', {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (res.ok) {
        const data = await res.json();
        setKnowledgeBases(data);
        if (data.length > 0) {
          setSelectedKB(data[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to fetch KBs:', err);
    }
  };

  const handleSave = async () => {
    if (!pageContent || !selectedKB) return;
    
    setSaving(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`http://localhost:3000/api/kbs/${selectedKB}/articles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: pageContent.title,
          content: `<p>来源: <a href="${pageContent.url}">${pageContent.url}</a></p><pre>${pageContent.content}</pre>`,
          summary: pageContent.excerpt,
          type: 'WEB_CLIP',
        }),
      });
      
      if (res.ok) {
        setSaved(true);
      } else {
        setError('保存失败');
      }
    } catch (err) {
      setError('保存失败，请检查服务器连接');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 w-80 flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (saved) {
    return (
      <div className="p-4 w-80 text-center">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <Check className="h-6 w-6 text-green-600" />
        </div>
        <p className="text-green-600 font-medium">已保存到知识库</p>
        <p className="text-sm text-gray-500 mt-1">{pageContent?.title}</p>
      </div>
    );
  }

  return (
    <div className="p-4 w-80">
      <div className="flex items-center gap-2 mb-4">
        <BookOpen className="h-5 w-5 text-blue-500" />
        <h1 className="font-semibold text-gray-900">知识库剪藏</h1>
      </div>
      
      {pageContent && (
        <>
          <div className="bg-gray-50 rounded-lg p-3 mb-4">
            <p className="text-sm font-medium text-gray-900 line-clamp-2">
              {pageContent.title}
            </p>
            <p className="text-xs text-gray-500 mt-1 truncate">
              {pageContent.url}
            </p>
          </div>
          
          <div className="mb-4">
            <label className="text-xs text-gray-500 block mb-1">选择知识库</label>
            <select
              value={selectedKB}
              onChange={(e) => setSelectedKB(e.target.value)}
              className="w-full border rounded-md px-2 py-1.5 text-sm"
            >
              {knowledgeBases.length === 0 ? (
                <option value="">请先创建知识库</option>
              ) : (
                knowledgeBases.map((kb) => (
                  <option key={kb.id} value={kb.id}>{kb.name}</option>
                ))
              )}
            </select>
          </div>
          
          {error && (
            <div className="flex items-center gap-2 text-red-500 text-sm mb-3">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}
          
          <button
            onClick={handleSave}
            disabled={saving || !selectedKB}
            className="w-full bg-blue-500 text-white py-2 rounded-md flex items-center justify-center gap-2 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Clipboard className="h-4 w-4" />
            )}
            {saving ? '保存中...' : '保存到知识库'}
          </button>
        </>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Popup />
  </React.StrictMode>
);