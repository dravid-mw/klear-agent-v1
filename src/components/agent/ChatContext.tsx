/**
 * ChatContext — global persistent chat store.
 *
 * A single conversation thread that accumulates messages as the user moves
 * through the campaign workflow (Candidates → Shortlist → Outreach → …).
 * Every ChatPanel reads from and writes to this shared context so the full
 * history is always visible regardless of which page is active.
 */

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';
import type { Message } from './ChatMessage';
import {
  getAgentResponse,
  CONTEXT_INITIAL_MESSAGES,
  type AgentContext,
} from './agentBrain';

// ── Context shape ─────────────────────────────────────────────────────────────

interface ChatContextValue {
  messages: Message[];
  isTyping: boolean;
  /** Call when a page mounts — adds that context's initial messages (once ever). */
  activateContext: (context: AgentContext) => void;
  /** User sends a free-text message; agent responds automatically. */
  sendUserMessage: (text: string, context: AgentContext) => void;
  /** Inject a CTA / action message from the page (e.g. "Move 5 to Shortlist"). */
  injectMessage: (msg: Message) => void;
}

const ChatCtx = createContext<ChatContextValue | null>(null);

// ── Provider ──────────────────────────────────────────────────────────────────

export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  // Track which contexts have already had their initial messages appended
  const seenContexts = useRef<Set<AgentContext>>(new Set());
  // Track injected CTA message IDs so we don't duplicate
  const injectedIds = useRef<Set<string>>(new Set());

  const append = useCallback((msgs: Message[]) => {
    setMessages(prev => [...prev, ...msgs]);
  }, []);

  /** Add context intro messages the first time that section is visited. */
  const activateContext = useCallback((context: AgentContext) => {
    if (seenContexts.current.has(context)) return;
    seenContexts.current.add(context);
    const initial = CONTEXT_INITIAL_MESSAGES[context];
    if (initial?.length) {
      append(initial);
    }
  }, [append]);

  /** User message → typing indicator → agent reply. */
  const sendUserMessage = useCallback((text: string, context: AgentContext) => {
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      type: 'text',
      content: text,
    };
    setMessages(prev => [...prev, userMsg]);

    setIsTyping(true);
    const delay = 700 + Math.random() * 600;
    setTimeout(() => {
      setIsTyping(false);
      const reply = getAgentResponse(text, context);
      setMessages(prev => [...prev, reply]);
    }, delay);
  }, []);

  /** Inject a CTA message (e.g. "Move 5 to Shortlist") — idempotent by msg.id. */
  const injectMessage = useCallback((msg: Message) => {
    const key = `injected-${msg.id}`;
    if (injectedIds.current.has(key)) {
      // Update in place if already present (e.g. count changed from 3→4→5)
      setMessages(prev =>
        prev.map(m => m.id === key ? { ...msg, id: key } : m)
      );
    } else {
      injectedIds.current.add(key);
      setMessages(prev => [...prev, { ...msg, id: key }]);
    }
  }, []);

  return (
    <ChatCtx.Provider value={{ messages, isTyping, activateContext, sendUserMessage, injectMessage }}>
      {children}
    </ChatCtx.Provider>
  );
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useChatContext(): ChatContextValue {
  const ctx = useContext(ChatCtx);
  if (!ctx) throw new Error('useChatContext must be used inside <ChatProvider>');
  return ctx;
}
