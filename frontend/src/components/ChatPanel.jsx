import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  AlertCircle,
  Check,
  Copy,
  MessageSquarePlus,
  Send,
  SlidersHorizontal
} from 'lucide-react';
import RobotHead from './RobotHead.jsx';

const STARTER_PROMPTS = [
  'Best value laptop for coding and multitasking under my budget',
  'Compare new vs. refurbished options that match my needs',
  'Which specs should I prioritize first for this workload?'
];

function MessageBubble({ msg }) {
  const [copied, setCopied] = useState(false);
  const isUser = msg.role === 'user';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(msg.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted browsers
    }
  };

  return (
    <div className={`msg-row ${isUser ? 'msg-row--user' : 'msg-row--assistant'}`}>
      {!isUser && (
        <div className="msg-avatar">
          <RobotHead size={38} trackCursor={false} />
        </div>
      )}
      <div className={`msg-bubble ${isUser ? 'msg-bubble--user' : 'msg-bubble--assistant'}`}>
        {isUser ? (
          <p className="msg-text">{msg.message}</p>
        ) : (
          <div className="msg-markdown">
            <ReactMarkdown>{msg.message}</ReactMarkdown>
          </div>
        )}
        {!isUser && (
          <div className="msg-actions">
            <button type="button" className="btn-copy" onClick={handleCopy} title="Copy answer">
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatPanel({
  messages,
  isLoading,
  isLoadingHistory,
  error,
  activeSummaryChips,
  onSend,
  onNewChat,
  onOpenFiltersMobile,
  onDismissError
}) {
  const [draft, setDraft] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setDraft('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <main className="chat-panel">
      {/* Compact Chat Subheader */}
      <div className="chat-panel__header">
        <div className="active-context">
          {activeSummaryChips.map((chip) => (
            <span key={chip} className="context-pill">
              {chip}
            </span>
          ))}
        </div>
        <div className="chat-panel__header-btns">
          <button
            type="button"
            className="btn-outline mobile-only"
            onClick={onOpenFiltersMobile}
          >
            <SlidersHorizontal size={14} />
            Filters
          </button>
          <button
            type="button"
            className="btn-outline"
            onClick={onNewChat}
            disabled={isLoading && messages.length === 0}
          >
            <MessageSquarePlus size={14} />
            New Chat
          </button>
        </div>
      </div>

      {/* Message Stream */}
      <div className="chat-messages">
        {isLoadingHistory ? (
          <div className="chat-empty">
            <RobotHead size={72} mood="thinking" />
            <p className="chat-empty__subtitle">Loading your previous conversation…</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="chat-empty">
            <div className="chat-empty__mascot">
              <RobotHead size={132} mood="idle" />
            </div>
            <h1>Smart Tech &amp; Budget Advisor</h1>
            <p className="chat-empty__subtitle">
              Tell me your budget, the work you do, and your favorite brand on the left - or just ask a question below. I&apos;ll analyze the best device options for you using Google Gemini.
            </p>
            <div className="starter-grid">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="starter-card"
                  onClick={() => onSend(prompt)}
                  disabled={isLoading}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="msg-list">
            {messages.map((msg, idx) => (
              <MessageBubble key={`${msg.role}-${idx}-${msg.created_at || idx}`} msg={msg} />
            ))}
            {isLoading && (
              <div className="msg-row msg-row--assistant">
                <div className="msg-avatar">
                  <RobotHead size={34} mood="thinking" />
                </div>
                <div className="msg-bubble msg-bubble--assistant typing-bubble">
                  <span className="typing-label">Analyzing your budget, needs &amp; preferences</span>
                  <span className="typing-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div className="error-banner" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
          <button type="button" onClick={onDismissError} aria-label="Dismiss error">
            ×
          </button>
        </div>
      )}

      {/* Composer */}
      <form className="chat-composer" onSubmit={handleSubmit}>
        <textarea
          className="chat-input"
          rows={1}
          placeholder="Ask about a device, compare brands, or follow up on a recommendation…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        />
        <button
          type="submit"
          className="btn-send"
          disabled={isLoading || draft.trim().length < 2}
          aria-label="Send message"
        >
          <Send size={17} />
          <span>Send</span>
        </button>
      </form>
    </main>
  );
}
