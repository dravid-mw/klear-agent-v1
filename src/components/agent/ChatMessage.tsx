import './ChatMessage.css';

export interface Message {
  id: string;
  role: 'agent' | 'user';
  type: 'text' | 'options' | 'summary' | 'files' | 'thinking' | 'action-complete';
  content: string;
  options?: Array<{ label: string; value: string }>;
  summary?: string;
  files?: Array<{ name: string; size: string; hasThumb?: boolean }>;
  /** Short label shown above message, e.g. "Influencers Found" */
  actionComplete?: string;
  /** Primary CTA button label inside the bubble */
  actionLabel?: string;
}

interface ChatMessageProps {
  message: Message;
  onOptionSelect?: (value: string) => void;
  onAction?: (action: string) => void;
}

// ── Klear logo asset (from Figma node 4169:344486) ───────────────────────────
// Background: linear-gradient(135deg, #6959A2 → #28BBBB) — matches agent-purple-light → teal
// Logo: Klear faceted gem, white, ~18×14 px centered in 32px circle
const KLEAR_LOGO = 'https://www.figma.com/api/mcp/asset/38fa6d01-b8f3-4f1c-99b5-7b86fa6c3908';

function AgentAvatar() {
  return (
    <div className="agent-avatar">
      <img
        src={KLEAR_LOGO}
        alt="Klear AI"
        className="agent-avatar__logo"
        /* Fallback: if image fails, the gradient circle still looks clean */
        onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
      />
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
                : <i className="fa-solid fa-file" />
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
        <AgentAvatar />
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
            <i className="fa-solid fa-circle-check" />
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
                  <i className="fa-solid fa-paper-plane" /> Send
                </button>
                <button className="btn btn--sm btn--ghost" onClick={() => onAction?.('skip')}>
                  Skip
                </button>
              </div>
            </div>
          )}

          {/* Primary CTA button */}
          {message.actionLabel && (
            <button
              className="chat-msg__cta-btn"
              onClick={() => onAction?.(message.actionLabel!)}
            >
              <i className="fa-solid fa-bolt" />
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
