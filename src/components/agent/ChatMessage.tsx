import { useState } from 'react';
import './ChatMessage.css';

export interface VettingItem {
  num: number;
  label: string;
  description: string;
  defaultChecked: boolean;
}

export interface DiscoveryItem {
  /** Font Awesome class e.g. "fab fa-instagram" — leave empty when using flag */
  icon?: string;
  /** Country flag emoji — only when no FA equivalent exists */
  flag?: string;
  text: string;
}

export interface Message {
  id: string;
  role: 'agent' | 'user';
  type: 'text' | 'options' | 'summary' | 'files' | 'thinking' | 'action-complete' | 'vetting-cta' | 'discovery-summary';
  content: string;
  options?: Array<{ label: string; value: string }>;
  summary?: string;
  files?: Array<{ name: string; size: string; hasThumb?: boolean }>;
  /** Short label shown above message, e.g. "Influencers Found" */
  actionComplete?: string;
  /** Primary CTA button label inside the bubble */
  actionLabel?: string;
  /** Items for the vetting analysis CTA card */
  vettingItems?: VettingItem[];
  /** Structured bullet rows for discovery-summary messages */
  discoveryItems?: DiscoveryItem[];
}

interface ChatMessageProps {
  message: Message;
  onOptionSelect?: (value: string) => void;
  onAction?: (action: string) => void;
}

// ── Action icon lookup ───────────────────────────────────────────────────────
// Maps the actionLabel text to a matching Font Awesome icon class.
// Icons are intentionally aligned with sidebar nav icons so the CTA visually
// corresponds to the section the action belongs to.
function getActionIcon(label: string): string {
  const l = label.toLowerCase();

  // Shortlist tab  →  far fa-check-circle
  if (l.includes('shortlist'))                                    return 'far fa-check-circle';
  // Sequences tab  →  far fa-list-alt
  if (l.includes('sequence'))                                     return 'far fa-list-alt';
  // Follow Ups tab →  far fa-clock
  if (l.includes('follow'))                                       return 'far fa-clock';
  // Campaign Invites tab  →  far fa-calendar-check
  if (l.includes('invite'))                                       return 'far fa-calendar-check';
  // Bulk email sends  →  fas fa-mail-bulk
  if (l.includes('send all') || l.includes('emails'))             return 'fas fa-mail-bulk';
  // Candidates  →  fas fa-user-plus
  if (l.includes('candidate') || l.includes('load more'))        return 'fas fa-user-plus';
  // Drafting / replying  →  fas fa-pen
  if (l.includes('draft') || l.includes('repl'))                  return 'fas fa-pen';
  // Run / Play  →  fas fa-play
  if (l.includes('run') || l.includes('play'))                    return 'fas fa-play';
  // Generic outreach send  →  far fa-paper-plane (Outreach tab icon)
  if (l.includes('send'))                                         return 'far fa-paper-plane';

  return 'fas fa-bolt'; // default
}

// ── Klear logo asset (from Figma node 4169:344486) ───────────────────────────
// Background: linear-gradient(135deg, #6959A2 → #28BBBB) — matches agent-purple-light → teal
// Logo: Klear faceted gem, white, ~18×14 px centered in 32px circle
const KLEAR_LOGO = 'https://www.figma.com/api/mcp/asset/38fa6d01-b8f3-4f1c-99b5-7b86fa6c3908';

function AgentAvatar({ loading = false }: { loading?: boolean }) {
  const inner = (
    <div className={`agent-avatar${loading ? ' agent-avatar--loading-inner' : ''}`}>
      <img
        src={KLEAR_LOGO}
        alt="Klear AI"
        className={`agent-avatar__logo${loading ? ' agent-avatar__logo--anim' : ''}`}
        onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
      />
    </div>
  );

  if (loading) {
    return (
      <div className="agent-avatar-ring" aria-hidden="true">
        {inner}
      </div>
    );
  }

  return inner;
}

// ── Vetting analysis CTA card ─────────────────────────────────────────────────
const VETTING_ITEMS_DEF: VettingItem[] = [
  { num: 1, label: 'Content Analysis',    defaultChecked: true,
    description: "The agent will check that the content these influencers post contains relevant content that fits your brand's aesthetic and voice." },
  { num: 2, label: 'Brand Safety',         defaultChecked: true,
    description: "The agent will test to see these profiles do not contain any flagged keywords, including language and images that might not represent your brand in good light." },
  { num: 3, label: 'Competitor Analysis',  defaultChecked: true,
    description: "Agent will check these influencers do not work or have worked with any of your competitors." },
  { num: 4, label: 'KPI Analysis',         defaultChecked: false,
    description: "The agent will check the influencers have at least 2% Eng. Rate and 5K Followers." },
  { num: 5, label: 'Target Audience',      defaultChecked: false,
    description: "The agent will double-check these influencers have audiences that are females from the United States, aged 25–35." },
  { num: 6, label: 'Custom',               defaultChecked: false,
    description: "Any custom criteria you want the AI Agent to check." },
];

function VettingCard({ onAction }: { onAction?: (action: string) => void }) {
  const [checked, setChecked] = useState<number[]>(
    VETTING_ITEMS_DEF.filter(i => i.defaultChecked).map(i => i.num)
  );
  const [started, setStarted] = useState(false);
  const [skipped, setSkipped] = useState(false);

  if (skipped) return null;

  const toggle = (num: number) => {
    if (started) return;
    setChecked(prev => prev.includes(num) ? prev.filter(n => n !== num) : [...prev, num]);
  };

  const handleStart = () => {
    setStarted(true);
    onAction?.('start-vetting');
  };

  return (
    <div className="vetting-card">
      {VETTING_ITEMS_DEF.map(item => {
        const on = checked.includes(item.num);
        return (
          <div
            key={item.num}
            className={`vetting-card__item${started ? ' vetting-card__item--done' : ''}`}
            onClick={() => toggle(item.num)}
          >
            <div className="vetting-card__item-hd">
              <i className={`far ${on ? 'fa-check-square vetting-card__cb--on' : 'fa-square vetting-card__cb--off'}`} />
              <span className="vetting-card__item-label">{item.num} - {item.label}</span>
            </div>
            <p className="vetting-card__item-desc">{item.description}</p>
          </div>
        );
      })}

      {!started ? (
        <div className="vetting-card__actions">
          <button className="btn-primary vetting-card__start-btn" onClick={handleStart}>
            <i className="fas fa-shield-alt" /> Start Vetting (50 Credits)
          </button>
          <button className="vetting-card__skip-btn" onClick={() => { setSkipped(true); onAction?.('skip-vetting'); }}>
            Skip
          </button>
        </div>
      ) : (
        <div className="vetting-card__confirmed">
          <i className="fas fa-check-circle" />
          Vetting started · reply with criteria below
        </div>
      )}
    </div>
  );
}

// ── Discovery summary card ────────────────────────────────────────────────────
function DiscoverySummaryCard({ items }: { items: DiscoveryItem[] }) {
  return (
    <div className="discovery-summary">
      {items.map((item, i) => (
        <div key={i} className="discovery-summary__row">
          <span className="discovery-summary__icon-wrap">
            {item.flag
              ? <span className="discovery-summary__flag">{item.flag}</span>
              : <i className={`${item.icon} discovery-summary__icon`} />
            }
          </span>
          <span className="discovery-summary__text">{item.text}</span>
        </div>
      ))}
    </div>
  );
}

// ── User message ─────────────────────────────────────────────────────────────
function UserMessage({ message }: { message: Message }) {
  if (message.type === 'files' && message.files) {
    return (
      <div className="chat-msg chat-msg--user">
        <div className="chat-msg__files-bubble">
          {message.content && <p className="chat-msg__files-text">{message.content}</p>}
          {message.files.map((f, i) => (
            <div key={i} className="chat-msg__file">
              {f.hasThumb
                ? <div className="chat-msg__file-thumb" />
                : <i className="fas fa-file" />
              }
              <span>{f.name}</span>
              <span className="chat-msg__file-size">{f.size}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="chat-msg chat-msg--user">
      <div className="chat-msg__user-bubble">{message.content}</div>
    </div>
  );
}

// ── Agent message ─────────────────────────────────────────────────────────────
function AgentMessage({ message, onOptionSelect, onAction }: ChatMessageProps) {
  if (message.type === 'thinking') {
    return (
      <div className="chat-msg chat-msg--agent">
        <AgentAvatar loading />
        <div className="chat-msg__thinking">
          <span /><span /><span />
        </div>
      </div>
    );
  }

  return (
    <div className="chat-msg chat-msg--agent">
      <AgentAvatar />
      <div className="chat-msg__agent-body">
        {/* Action-complete badge */}
        {message.actionComplete && (
          <div className="chat-msg__action-complete">
            <i className="fas fa-check-circle" />
            {message.actionComplete}
          </div>
        )}

        {/* Bubble */}
        <div className="chat-msg__agent-bubble">
          <p className="chat-msg__text">{message.content}</p>

          {/* Summary block */}
          {message.summary && (
            <blockquote className="chat-msg__summary">{message.summary}</blockquote>
          )}

          {/* Radio options */}
          {message.type === 'options' && message.options && (
            <div className="chat-msg__options">
              {message.options.map(opt => (
                <label key={opt.value} className="chat-msg__option">
                  <input
                    type="radio"
                    name={`opts-${message.id}`}
                    value={opt.value}
                    onChange={() => onOptionSelect?.(opt.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
              <label className="chat-msg__option chat-msg__option--text">
                <input type="radio" name={`opts-${message.id}`} value="other" />
                <input className="chat-msg__other-input" type="text" placeholder="Something Else" />
              </label>
              <div className="chat-msg__option-actions">
                <button
                  className="btn btn--sm btn--primary"
                  onClick={() => onAction?.('send')}
                >
                  <i className="fas fa-paper-plane" /> Send
                </button>
                <button className="btn btn--sm btn--ghost" onClick={() => onAction?.('skip')}>
                  Skip
                </button>
              </div>
            </div>
          )}

          {/* Vetting analysis CTA card */}
          {message.type === 'vetting-cta' && (
            <VettingCard onAction={onAction} />
          )}

          {/* Discovery summary bullet list */}
          {message.type === 'discovery-summary' && message.discoveryItems && (
            <DiscoverySummaryCard items={message.discoveryItems} />
          )}

          {/* Primary CTA button — icon is resolved per action label */}
          {message.actionLabel && (
            <button
              className="chat-msg__cta-btn"
              onClick={() => onAction?.(message.actionLabel!)}
            >
              <i className={getActionIcon(message.actionLabel)} />
              {message.actionLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Public export ─────────────────────────────────────────────────────────────
export function ChatMessage({ message, onOptionSelect, onAction }: ChatMessageProps) {
  if (message.role === 'user') {
    return <UserMessage message={message} />;
  }
  return (
    <AgentMessage
      message={message}
      onOptionSelect={onOptionSelect}
      onAction={onAction}
    />
  );
}
