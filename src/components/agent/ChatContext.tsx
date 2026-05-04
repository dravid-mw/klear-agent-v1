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
  type AppAction,
} from './agentBrain';

// ── Automation types ───────────────────────────────────────────────────────────

export type AutomationStage = 'Discover' | 'Vet' | 'Outreach' | 'Negotiate' | 'Invite';
export type AutomationMode = 'off' | 'needs_approval' | 'autopilot';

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
  /** Current automation settings per stage. */
  automationSettings: Record<AutomationStage, AutomationMode>;
  /** Update a single stage's automation mode. */
  updateAutomationSetting: (stage: AutomationStage, value: AutomationMode) => void;
  /** Undo the last action — appends an agent confirmation message. */
  undoLastAction: () => void;
  /** Register a listener for agent actions; returns unsubscribe function. */
  onAgentAction: (cb: (action: AppAction) => void) => () => void;
}

export type { AppAction };

const ChatCtx = createContext<ChatContextValue | null>(null);

// ── Provider ──────────────────────────────────────────────────────────────────

export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  // Track which contexts have already had their initial messages appended
  const seenContexts = useRef<Set<AgentContext>>(new Set());
  // Track injected CTA message IDs so we don't duplicate
  const injectedIds = useRef<Set<string>>(new Set());
  // Action listeners
  const actionListeners = useRef<Array<(a: AppAction) => void>>([]);

  // Automation settings state
  const [automationSettings, setAutomationSettings] = useState<Record<AutomationStage, AutomationMode>>({
    Discover:  'autopilot',
    Vet:       'autopilot',
    Outreach:  'autopilot',
    Negotiate: 'needs_approval',
    Invite:    'needs_approval',
  });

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
      setMessages(prev => [...prev, reply.message]);
      if (reply.action) {
        actionListeners.current.forEach(cb => cb(reply.action!));
      }
    }, delay);
  }, []);

  /** Register a listener for agent actions; returns unsubscribe function. */
  const onAgentAction = useCallback((cb: (action: AppAction) => void) => {
    actionListeners.current.push(cb);
    return () => {
      actionListeners.current = actionListeners.current.filter(x => x !== cb);
    };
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

  /** Update automation setting for a stage; if 'needs_approval', append agent message. */
  const updateAutomationSetting = useCallback((stage: AutomationStage, value: AutomationMode) => {
    setAutomationSettings(prev => ({ ...prev, [stage]: value }));
    if (value === 'needs_approval') {
      const agentMsg: Message = {
        id: `automation-${stage}-${Date.now()}`,
        role: 'agent',
        type: 'text',
        content: `Got it — I'll pause before running the ${stage} stage and wait for your approval.`,
      };
      setMessages(prev => [...prev, agentMsg]);
    }
  }, []);

  /** Undo last action — appends agent confirmation. */
  const undoLastAction = useCallback(() => {
    const agentMsg: Message = {
      id: `undo-${Date.now()}`,
      role: 'agent',
      type: 'text',
      content: "Done — I've undone the last action. The affected influencer's status has been rolled back.",
    };
    setMessages(prev => [...prev, agentMsg]);
  }, []);

  return (
    <ChatCtx.Provider value={{
      messages,
      isTyping,
      activateContext,
      sendUserMessage,
      injectMessage,
      automationSettings,
      updateAutomationSetting,
      undoLastAction,
      onAgentAction,
    }}>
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
