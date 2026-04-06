/**
 * ChatPanel — left-side AI chat column used in every split-view page.
 *
 * Reads from / writes to the global ChatContext so the full conversation
 * history persists as the user navigates between pages.
 */

import { useState, useRef, useEffect } from 'react';
import { ChatMessage } from './ChatMessage';
import type { Message } from './ChatMessage';
import { useChatContext } from './ChatContext';
import type { AgentContext } from './agentBrain';
import './ChatPanel.css';

interface ChatPanelProps {
  context: AgentContext;
  /** CTA injected by the parent when page state crosses a threshold
   *  (e.g. "Move 5 to Shortlist" when approved count changes). */
  injectedMessage?: Message | null;
  onAction?: (action: string) => void;
}

export function ChatPanel({ context, injectedMessage, onAction }: ChatPanelProps) {
  const { messages, isTyping, activateContext, sendUserMessage, injectMessage } =
    useChatContext();

  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  // On mount (or context change), add this section's intro messages once
  useEffect(() => {
    activateContext(context);
  }, [context, activateContext]);

  // Scroll to bottom whenever messages / typing changes
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Inject external CTA messages from the parent (idempotent)
  useEffect(() => {
    if (injectedMessage) injectMessage(injectedMessage);
  }, [injectedMessage, injectMessage]);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    sendUserMessage(text, context);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <aside className="chat-panel">
      <div className="chat-panel__messages">
        {messages.map(msg => (
          <ChatMessage
            key={msg.id}
            message={msg}
            onAction={action => onAction?.(action)}
          />
        ))}

        {isTyping && (
          <ChatMessage
            message={{ id: 'typing', role: 'agent', type: 'thinking', content: '' }}
          />
        )}

        <div ref={endRef} />
      </div>

      <div className="chat-panel__input-row">
        <button className="chat-panel__attach-btn" title="Attach file">
          <i className="fa-solid fa-paperclip" />
        </button>
        <input
          className="chat-panel__input"
          placeholder="Ask me anything…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          className={`chat-panel__send-btn ${input.trim() ? 'chat-panel__send-btn--active' : ''}`}
          onClick={send}
          disabled={!input.trim()}
          title="Send"
        >
          <i className="fa-solid fa-paper-plane" />
        </button>
      </div>
    </aside>
  );
}
