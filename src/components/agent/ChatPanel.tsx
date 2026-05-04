/**
 * ChatPanel — left-side AI chat column used in every split-view page.
 *
 * Message order: oldest at top, newest at bottom.
 * On every new message the list auto-scrolls so the newest message
 * sits LAST_MSG_TOP_OFFSET px below the top of the visible container —
 * i.e. it "jumps to the visible top".  The user can still scroll up
 * freely to read older messages.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { ChatMessage } from './ChatMessage';
import type { Message } from './ChatMessage';
import { useChatContext } from './ChatContext';
import type { AgentContext } from './agentBrain';
import { AttachDropdown } from '../ui/AttachDropdown';
import './ChatPanel.css';
import type { AppAction } from './ChatContext';


const CHAT_MIN_WIDTH = 400;
const CHAT_MAX_WIDTH = 900;

/** How many px below the container top the newest message should land */
const LAST_MSG_TOP_OFFSET = 80;

interface ChatPanelProps {
  context: AgentContext;
  /** CTA injected by the parent when page state crosses a threshold
   *  (e.g. "Move 5 to Shortlist" when approved count changes). */
  injectedMessage?: Message | null;
  onAction?: (action: string) => void;
}

export function ChatPanel({ context, injectedMessage, onAction }: ChatPanelProps) {
  const { messages, isTyping, activateContext, sendUserMessage, injectMessage, onAgentAction } =
    useChatContext();

  const [input, setInput] = useState('');
  const [attachOpen, setAttachOpen] = useState(false);
  const attachBtnRef = useRef<HTMLButtonElement>(null);
  const [panelWidth, setPanelWidth] = useState(400);
  const isResizing = useRef(false);
  const startX = useRef(0);
  const startWidth = useRef(0);
  const messagesRef = useRef<HTMLDivElement>(null);
  const lastMsgRef = useRef<HTMLDivElement>(null);
  const prevMsgCount = useRef(0);
  const prevTyping = useRef(false);

  // ── Resize logic ────────────────────────────────────────────────────────────
  const onMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing.current) return;
    const delta = e.clientX - startX.current;
    const next = Math.min(CHAT_MAX_WIDTH, Math.max(CHAT_MIN_WIDTH, startWidth.current + delta));
    setPanelWidth(next);
  }, []);

  const onMouseUp = useCallback(() => {
    if (!isResizing.current) return;
    isResizing.current = false;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
  }, [onMouseMove]);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    startX.current = e.clientX;
    startWidth.current = panelWidth;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  // ── Context init ────────────────────────────────────────────────────────────
  useEffect(() => {
    activateContext(context);
  }, [context, activateContext]);

  // ── Subscribe to agent actions and forward to onAction prop ─────────────────
  useEffect(() => {
    if (!onAction) return;
    const unsubscribe = onAgentAction((action: AppAction) => {
      onAction(action.type);
    });
    return unsubscribe;
  }, [onAgentAction, onAction]);

  // ── Scroll: newest message appears LAST_MSG_TOP_OFFSET px from container top ─
  const scrollToLastMessage = useCallback(() => {
    requestAnimationFrame(() => {
      if (!lastMsgRef.current || !messagesRef.current) return;
      const container = messagesRef.current;
      const lastMsg   = lastMsgRef.current;

      // Current visual distance of the last-msg top from the container's top edge
      const containerRect = container.getBoundingClientRect();
      const lastMsgRect   = lastMsg.getBoundingClientRect();
      const currentVisualOffset = lastMsgRect.top - containerRect.top;

      // Shift scrollTop so the message lands at LAST_MSG_TOP_OFFSET
      container.scrollTop += currentVisualOffset - LAST_MSG_TOP_OFFSET;
    });
  }, []);

  // Fire on new message
  useEffect(() => {
    const count = messages.length;
    if (count !== prevMsgCount.current) {
      scrollToLastMessage();
    }
    prevMsgCount.current = count;
  }, [messages, scrollToLastMessage]);

  // Fire when typing indicator appears / disappears
  useEffect(() => {
    if (isTyping !== prevTyping.current) {
      scrollToLastMessage();
    }
    prevTyping.current = isTyping;
  }, [isTyping, scrollToLastMessage]);

  // ── Inject external CTA messages (idempotent) ───────────────────────────────
  useEffect(() => {
    if (injectedMessage) injectMessage(injectedMessage);
  }, [injectedMessage, injectMessage]);

  // ── Input handlers ──────────────────────────────────────────────────────────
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

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <aside className="chat-panel" style={{ width: panelWidth }}>
      {/* Drag-to-resize handle */}
      <div className="chat-panel__resize-handle" onMouseDown={startResize}>
        <div className="chat-panel__resize-grip">
          <span /><span /><span />
          <span /><span /><span />
        </div>
      </div>

      {/* Messages — oldest first (top), newest last (bottom) */}
      <div className="chat-panel__messages" ref={messagesRef}>
        {messages.map((msg, idx) => {
          const isLast = idx === messages.length - 1 && !isTyping;
          return (
            <div key={msg.id} ref={isLast ? lastMsgRef : undefined}>
              <ChatMessage
                message={msg}
                onAction={action => {
                  if (action === 'start-vetting') {
                    injectMessage({
                      id: `vetting-criteria-${Date.now()}`,
                      role: 'agent',
                      type: 'text',
                      content: 'Great! Please reply with your specific criteria for each selected analysis. Use the format: "1 - [content focus], 2 - [brand safety rules], 3 - [competitor names]". For Custom (#6), describe anything specific you want me to check.',
                    });
                  }
                  onAction?.(action);
                }}
              />
            </div>
          );
        })}

        {/* Typing indicator — always the last visible item */}
        {isTyping && (
          <div ref={lastMsgRef}>
            <ChatMessage
              message={{ id: 'typing', role: 'agent', type: 'thinking', content: '' }}
            />
          </div>
        )}
      </div>

      {/* Input bar */}
      <div className="chat-panel__input-row">
        <div className="chat-panel__input-bar">
          <button
            ref={attachBtnRef}
            className="chat-panel__attach-btn"
            title="Attach"
            onClick={() => setAttachOpen(v => !v)}
          >
            <i className="far fa-plus" />
          </button>
          <input
            className="chat-panel__input"
            placeholder="Type anything"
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
            <i className="fas fa-arrow-up" />
          </button>
        </div>
      </div>

      <AttachDropdown
        anchorEl={attachBtnRef.current}
        open={attachOpen}
        onClose={() => setAttachOpen(false)}
      />
    </aside>
  );
}
