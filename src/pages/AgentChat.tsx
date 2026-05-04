import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { ChatMessage, type Message } from '../components/agent/ChatMessage';
import { AttachDropdown } from '../components/ui/AttachDropdown';
import { campaigns } from '../data/mockData';
import './AgentChat.css';

const INITIAL_FLOW: Message[] = [
  {
    id: '1',
    role: 'agent',
    type: 'text',
    content: 'What campaign are you looking to create?',
  },
];

const FLOW_STEPS = (input: string): Message[] => [
  {
    id: 'u1',
    role: 'user',
    type: 'text',
    content: input,
  },
  {
    id: 'a2',
    role: 'agent',
    type: 'options',
    content: "Great! What type of campaign is this?",
    options: [
      { label: 'Brand Awareness', value: 'brand_awareness' },
      { label: 'Product Launch', value: 'product_launch' },
      { label: 'Brand Partnership', value: 'brand_partnership' },
    ],
  },
];

const FLOW_AFTER_TYPE = (): Message[] => [
  {
    id: 'u2',
    role: 'user',
    type: 'text',
    content: 'Product Launch',
  },
  {
    id: 'a3',
    role: 'agent',
    type: 'text',
    content: "Great start! Can you share more about your ideal audience — kids, parents, or families?",
  },
];

const FLOW_AFTER_AUDIENCE = (audience: string): Message[] => [
  {
    id: 'u3',
    role: 'user',
    type: 'text',
    content: audience,
  },
  {
    id: 'a4',
    role: 'agent',
    type: 'text',
    content: "Got it. Could you share your preferred parenting style (gentle, modern, etc.), age of kids, or any profiles you admire? Any images or a campaign brief?",
  },
];

const FLOW_AFTER_BRIEF = (): Message[] => [
  {
    id: 'u4',
    role: 'user',
    type: 'files',
    content: 'Also use this influencer profile as inspiration:\nwww.instagram.com/daniel_ravid_tabarani/',
    files: [
      { name: 'Brief.pdf', size: '780k' },
      { name: '2713548_file001_12.pdf', size: '780k', hasThumb: true },
    ],
  },
  {
    id: 'a5',
    role: 'agent',
    type: 'text',
    content: "Great, do you also have a budget for this campaign?",
  },
];

const FLOW_AFTER_BUDGET = (budget: string): Message[] => [
  {
    id: 'u5',
    role: 'user',
    type: 'text',
    content: budget,
  },
  {
    id: 'a6',
    role: 'agent',
    type: 'summary',
    actionComplete: 'Discovery Prompt Created',
    content: "Thanks! Based on all this information, here's the ideal influencer description:",
    summary: "An influencer from the United Kingdom who is a parent to young kids and creates engaging, fun content about family life and healthy living, with a female audience that are aged 25-35. Focuses on playful meal ideas, wellness routines, and authentic parenting moments. Has an upbeat, approachable personality that resonates with modern families seeking better, natural food choices.",
    actionLabel: '  Find Candidates',
  },
];

function TypingMessage() {
  return (
    <ChatMessage
      message={{ id: 'typing', role: 'agent', type: 'thinking', content: '' }}
    />
  );
}

type FlowStep = 'initial' | 'awaiting_type' | 'awaiting_audience' | 'awaiting_brief' | 'awaiting_budget' | 'complete';

interface AgentChatProps {
  isNew?: boolean;
}

export function AgentChat({ isNew }: AgentChatProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const campaign = campaigns.find(c => c.id === id);

  const [messages, setMessages] = useState<Message[]>(INITIAL_FLOW);
  const [input, setInput] = useState('');
  const [step, setStep] = useState<FlowStep>('initial');
  const [isTyping, setIsTyping] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const attachBtnRef = useRef<HTMLButtonElement>(null);
  const welcomeAttachBtnRef = useRef<HTMLButtonElement>(null);
  const [welcomeAttachOpen, setWelcomeAttachOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => { scrollToBottom(); }, [messages, isTyping]);

  const addAgentMessages = (newMsgs: Message[], delay = 800) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, ...newMsgs]);
    }, delay);
  };

  const handleSend = () => {
    if (!input.trim()) return;
    const userInput = input.trim();
    setInput('');

    if (step === 'initial') {
      setMessages(prev => [...prev, ...FLOW_STEPS(userInput)]);
      setStep('awaiting_type');
    } else if (step === 'awaiting_audience') {
      setMessages(prev => [...prev, ...FLOW_AFTER_AUDIENCE(userInput)]);
      setStep('awaiting_brief');
    } else if (step === 'awaiting_brief') {
      setMessages(prev => [...prev, ...FLOW_AFTER_BRIEF()]);
      setStep('awaiting_budget');
    } else if (step === 'awaiting_budget') {
      addAgentMessages(FLOW_AFTER_BUDGET(userInput));
      setStep('complete');
    } else {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', type: 'text', content: userInput }]);
    }
  };

  const handleOptionSelect = (_value: string) => {};

  const handleAction = (action: string) => {
    if (action === 'send') {
      setMessages(prev => [...prev, ...FLOW_AFTER_TYPE()]);
      setStep('awaiting_audience');
    } else if (action === '  Find Candidates') {
      navigate(`/agent/${id ?? 'camp-4'}/candidates`);
    } else if (action === 'skip') {
      setMessages(prev => [...prev, ...FLOW_AFTER_TYPE()]);
      setStep('awaiting_audience');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isEmptyInitial = messages.length === 1 && step === 'initial';
  const campaignName = campaign?.name ?? 'New Campaign';

  return (
    <div className="app-shell">
      <Sidebar mode="campaign" campaignName={isNew ? undefined : campaignName} />
      <main className="agent-chat">
        <div className={`agent-chat__messages ${isEmptyInitial ? 'agent-chat__messages--centered' : ''}`}>
          {isEmptyInitial ? (
            <div className="agent-chat__welcome">
              <h1 className="agent-chat__welcome-title">What campaign are you looking to create?</h1>
              <div className="agent-chat__welcome-input-wrap">
                <textarea
                  className="agent-chat__welcome-textarea"
                  placeholder="Tell me what kind of influencer you're looking for. You can also share your product details, a campaign brief, images, or Instagram profiles that represent the style you want."
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <div className="agent-chat__welcome-actions">
                  <button
                    ref={welcomeAttachBtnRef}
                    className="agent-chat__attach-btn"
                    onClick={() => setWelcomeAttachOpen(v => !v)}
                  >
                    <i className="far fa-plus" />
                  </button>
                  <button
                    className={`agent-chat__send-btn ${input.trim() ? 'agent-chat__send-btn--active' : ''}`}
                    onClick={handleSend}
                    disabled={!input.trim()}
                  >
                    <i className="fas fa-arrow-up" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="agent-chat__thread">
              {messages.map(msg => (
                <ChatMessage
                  key={msg.id}
                  message={msg}
                  onOptionSelect={handleOptionSelect}
                  onAction={handleAction}
                />
              ))}
              {isTyping && <TypingMessage />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {!isEmptyInitial && (
          <div className="agent-chat__input-row">
            <div className="agent-chat__input-bar">
              <button
                ref={attachBtnRef}
                className="agent-chat__attach-btn"
                onClick={() => setAttachOpen(v => !v)}
              >
                <i className="far fa-plus" />
              </button>
              <input
                className="agent-chat__input"
                placeholder="Type anything"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <button
                className={`agent-chat__send-btn ${input.trim() ? 'agent-chat__send-btn--active' : ''}`}
                onClick={handleSend}
                disabled={!input.trim()}
              >
                <i className="fas fa-arrow-up" />
              </button>
            </div>
          </div>
        )}
      </main>

      <AttachDropdown
        anchorEl={welcomeAttachBtnRef.current}
        open={welcomeAttachOpen}
        onClose={() => setWelcomeAttachOpen(false)}
      />
      <AttachDropdown
        anchorEl={attachBtnRef.current}
        open={attachOpen}
        onClose={() => setAttachOpen(false)}
      />
    </div>
  );
}
