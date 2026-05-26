import React, { useState, useEffect, useRef, useCallback } from 'react';
import { sendChatMessage, fetchChatHistory, clearChatHistory } from '../services/api';
import { useToast } from './Toast';

/* ── Typewriter hook ── */
function useTypewriter(text, active) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!active || !text) {
      setDisplayed(text || '');
      setDone(true);
      return;
    }
    setDisplayed('');
    setDone(false);
    let i = 0;
    const id = setInterval(() => {
      i += 4; // reveal 4 chars per tick for speed
      setDisplayed(text.slice(0, i));
      if (i >= text.length) {
        setDone(true);
        clearInterval(id);
      }
    }, 16);
    return () => clearInterval(id);
  }, [text, active]);

  return { displayed, done };
}

/* ── Message bubble ── */
function MessageBubble({ role, content, animate, isError }) {
  const isUser = role === 'user';
  const { displayed } = useTypewriter(content, animate && !isUser);
  const text = (animate && !isUser) ? displayed : content;

  return (
    <div className={`flex gap-2.5 mb-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      {!isUser && (
        <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 shadow-glow-sm ${isError ? 'bg-accent-pink' : 'bg-accent'}`}>
          <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2l2.09 6.26L20 10l-5.91 1.74L12 18l-2.09-6.26L4 10l5.91-1.74L12 2z" />
          </svg>
        </div>
      )}

      <div className={`flex flex-col gap-1 max-w-[82%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? 'bg-accent text-white rounded-tr-sm'
              : isError
                ? 'bg-surface border border-accent-pink/50 text-accent-pink rounded-tl-sm'
                : 'bg-surface border border-border text-text-primary rounded-tl-sm'
          }`}
        >
          {text}
          {animate && !isUser && !text && (
            <span className="inline-block w-2 h-3.5 bg-accent/60 rounded-sm animate-pulse2 ml-0.5" />
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Typing indicator ── */
function TypingIndicator() {
  return (
    <div className="flex gap-2.5 mb-4">
      <div className="w-7 h-7 rounded-full bg-accent flex items-center justify-center flex-shrink-0 shadow-glow-sm">
        <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2l2.09 6.26L20 10l-5.91 1.74L12 18l-2.09-6.26L4 10l5.91-1.74L12 2z" />
        </svg>
      </div>
      <div className="bg-surface border border-border rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
        {[0, 150, 300].map((d) => (
          <span
            key={d}
            className="w-1.5 h-1.5 rounded-full bg-text-secondary animate-dot"
            style={{ animationDelay: `${d}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

/* ── Empty state ── */
const FILE_CHIPS = [
  'Summarize this document',
  'What are the key points?',
  'Translate to French',
];

const DRIVE_CHIPS = [
  'List all my PDFs',
  'Find my most recent file',
  'What videos do I have?',
  'Show me files from this month',
];

function EmptyState({ file, onChip }) {
  const chips = file ? FILE_CHIPS : DRIVE_CHIPS;
  return (
    <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden gap-4 text-center px-6">
      <div className="glow-circle" />
      <div className="relative z-10">
        <div className="w-14 h-14 rounded-full bg-surface border border-border flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-accent" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2l2.09 6.26L20 10l-5.91 1.74L12 18l-2.09-6.26L4 10l5.91-1.74L12 2z" />
          </svg>
        </div>
        {file ? (
          <>
            <p className="text-base font-semibold text-text-primary">Ask anything about this file</p>
            <p className="text-sm text-text-secondary mt-1">{file.name}</p>
          </>
        ) : (
          <>
            <p className="text-base font-semibold text-text-primary">Drive Assistant ready</p>
            <p className="text-sm text-text-secondary mt-1">Find files, explore your Drive, or ask anything</p>
          </>
        )}
      </div>
      <div className="relative z-10 flex flex-wrap gap-2 justify-center mt-2">
        {chips.map((chip) => (
          <button
            key={chip}
            onClick={() => onChip(chip)}
            className="px-3.5 py-1.5 rounded-full bg-surface border border-border text-xs text-text-secondary hover:border-accent/50 hover:text-accent transition-all"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}

const DRIVE_KEY = '__drive__';

/* ── Main ChatPanel ── */
export default function ChatPanel({ file, mobileOpen, onMobileClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [animatingIdx, setAnimatingIdx] = useState(-1);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const prevChatKeyRef = useRef(null);
  const addToast = useToast();

  // Load history whenever the active chat changes (file or Drive assistant)
  useEffect(() => {
    const chatKey = file?.id || DRIVE_KEY;
    if (chatKey === prevChatKeyRef.current) return;
    prevChatKeyRef.current = chatKey;

    async function load() {
      setHistoryLoading(true);
      setMessages([]);
      try {
        const data = await fetchChatHistory(chatKey);
        setMessages(data.history || []);
      } catch {
        setMessages([]);
      } finally {
        setHistoryLoading(false);
      }
    }
    load();
  }, [file]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function handleSend() {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');

    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((m) => [...m, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const data = await sendChatMessage(file?.id || null, userMsg, history);
      setMessages((m) => {
        const newMsgs = [...m, { role: 'assistant', content: data.response }];
        setAnimatingIdx(newMsgs.length - 1);
        return newMsgs;
      });
    } catch (err) {
      setMessages((m) => [...m, { role: 'assistant', content: err.message, isError: true }]);
    } finally {
      setLoading(false);
      setTimeout(() => textareaRef.current?.focus(), 50);
    }
  }

  async function handleClear() {
    if (!messages.length) return;
    const chatKey = file?.id || DRIVE_KEY;
    try {
      await clearChatHistory(chatKey);
      setMessages([]);
    } catch (err) {
      addToast(err.message, 'error');
    }
  }

  function handleExport() {
    if (!messages.length) return;
    const title = file ? file.name : 'Drive Assistant';
    const slug = file ? file.name.replace(/[^a-z0-9]/gi, '_') : 'drive_assistant';
    const lines = [
      `# Chat — ${title}`,
      `_Exported ${new Date().toLocaleString()}_`,
      '',
      ...messages.map((m) =>
        `**${m.role === 'user' ? 'You' : 'AI'}:** ${m.content}`
      ),
    ];
    const blob = new Blob([lines.join('\n\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-${slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Chat exported', 'success');
  }

  const handleChip = useCallback((chip) => {
    setInput(chip);
    textareaRef.current?.focus();
  }, []);

  const panelContent = (
    <div className="flex flex-col h-full bg-bg">
      {/* Header */}
      <div className="flex-shrink-0 px-4 py-3.5 border-b border-border bg-surface/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative flex-shrink-0">
              <div className="w-2 h-2 rounded-full bg-accent animate-pulse2" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-text-primary">
                {file ? 'AI Assistant' : 'Drive Assistant'}
              </p>
              <p className="text-xs text-text-secondary truncate max-w-[160px]">
                {file ? file.name : 'All files available'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            {messages.length > 0 && (
              <>
                {/* Export chat as Markdown */}
                <button
                  onClick={handleExport}
                  title="Export chat"
                  className="w-7 h-7 flex items-center justify-center rounded-btn text-text-secondary hover:text-accent transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
                {/* Clear chat */}
                <button onClick={handleClear} title="Clear chat"
                  className="w-7 h-7 flex items-center justify-center rounded-btn text-text-secondary hover:text-accent-pink transition-colors">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </>
            )}
            {/* Mobile close */}
            {onMobileClose && (
              <button onClick={onMobileClose}
                className="lg:hidden w-7 h-7 flex items-center justify-center rounded-btn text-text-secondary hover:text-text-primary transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Messages / empty state */}
      {!historyLoading && messages.length === 0 ? (
        <EmptyState file={file} onChip={handleChip} />
      ) : (
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {historyLoading && (
            <div className="flex justify-center py-6">
              <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {messages.map((msg, i) => (
            <MessageBubble
              key={i}
              role={msg.role}
              content={msg.content}
              animate={i === animatingIdx}
              isError={msg.isError}
            />
          ))}

          {loading && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Input */}
      <div className="flex-shrink-0 px-4 py-3 border-t border-border bg-surface/20">
        <div className="flex items-end gap-2">
          <div className="flex-1 bg-surface border border-border rounded-card overflow-hidden focus-within:border-accent/50 focus-within:ring-1 focus-within:ring-accent/20 transition-all">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={file ? 'Ask anything about this file…' : 'Find a file, or ask anything…'}
              disabled={loading}
              rows={1}
              className="w-full bg-transparent text-text-primary text-sm placeholder-text-secondary px-3.5 py-2.5 focus:outline-none resize-none disabled:opacity-40 max-h-28"
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="w-9 h-9 flex-shrink-0 flex items-center justify-center rounded-full bg-accent hover:bg-accent/90 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-glow-sm mb-0.5"
          >
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
        <p className="text-[10px] text-text-secondary text-center mt-2">
          Powered by Gemini 2.0 Flash
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop panel */}
      <div className="hidden lg:flex flex-col w-[360px] flex-shrink-0 border-l border-border">
        {panelContent}
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onMobileClose} />
          <div className="relative ml-auto w-[340px] max-w-[90vw] h-full animate-drawer-in">
            {panelContent}
          </div>
        </div>
      )}
    </>
  );
}
