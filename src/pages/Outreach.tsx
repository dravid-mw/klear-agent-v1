import { useState, useRef, useEffect, useLayoutEffect, Fragment } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { ChatPanel } from '../components/agent/ChatPanel';
import { ViewControlDropdown } from '../components/ui/ViewControlDropdown';
import { CreditBadge } from '../components/ui/CreditBadge';
import type { AgentContext } from '../components/agent/agentBrain';
import { useChatContext } from '../components/agent/ChatContext';
import { useCredits } from '../context/CreditsContext';
import { influencers, campaigns, outreachEmail } from '../data/mockData';
import './Outreach.css';

// ── Outreach email editor (original content) ──────────────────────────────────

type OutreachShowFilter = 'All' | 'Unsent' | 'Sent' | 'Failed';

// Mock sent status per influencer (for demo purposes)
const SENT_STATUS: Record<string, 'sent' | 'unsent' | 'failed'> = {};

function OutreachPanel() {
  const [selectedInf, setSelectedInf] = useState(influencers[3].id);
  const [emailBody, setEmailBody] = useState(outreachEmail.body);
  const [sentCount] = useState(0);
  const [showFilter, setShowFilter] = useState<OutreachShowFilter>('All');
  const allShortlisted = influencers.filter(i => i.vettingStatus === 'approved');
  const { deductCredits } = useCredits();

  const filteredShortlisted = allShortlisted.filter(inf => {
    const status = SENT_STATUS[inf.id] ?? 'unsent';
    if (showFilter === 'All') return true;
    if (showFilter === 'Sent') return status === 'sent';
    if (showFilter === 'Unsent') return status === 'unsent';
    if (showFilter === 'Failed') return status === 'failed';
    return true;
  });

  const totalCount = allShortlisted.length;

  return (
    <>
      {/* Stats bar */}
      <div className="outreach-stats-bar">
        <div className="outreach-stats-bar__count">
          <span className="outreach-stats-bar__num">{sentCount} / {totalCount}</span>
          <span className="outreach-stats-bar__label">Emails Sent</span>
        </div>
        <div className="outreach-stats-bar__right">
          <ViewControlDropdown
            label="Show"
            value={showFilter}
            options={['All', 'Unsent', 'Sent', 'Failed']}
            onChange={v => setShowFilter(v as OutreachShowFilter)}
          />
        </div>
      </div>

      {/* Split: influencer list + email — inside 28px padded wrapper */}
      <div className="outreach-body-wrap">
      <div className="outreach-body">
        {/* Influencer list */}
        <div className="outreach-inf-list">
          <div className="outreach-inf-list__header">
            <span className="ds-body2">{filteredShortlisted.length} Influencers{showFilter !== 'All' ? ` (${showFilter})` : ''}</span>
            <button className="btn-icon">
              <i className="fas fa-search" />
            </button>
          </div>
          {filteredShortlisted.map(inf => (
            <div
              key={inf.id}
              className={`outreach-inf-item ${selectedInf === inf.id ? 'outreach-inf-item--active' : ''}`}
              onClick={() => setSelectedInf(inf.id)}
            >
              <img src={inf.avatar} alt={inf.name} className="outreach-inf-item__avatar" />
              <div className="outreach-inf-item__info">
                <div className="outreach-inf-item__name">{inf.name}</div>
                <div className={`outreach-inf-item__email ${!inf.email ? 'outreach-inf-item__email--missing' : ''}`}>
                  {inf.email
                    ? <><i className="fas fa-envelope" /> {inf.email}</>
                    : <><i className="fas fa-exclamation-circle" /> Missing Email</>
                  }
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Email editor */}
        <div className="outreach-email">
          <div className="outreach-email__header">
            <div className="outreach-email__subject-row">
              <span className="outreach-email__subject-label">Subject:</span>
              <span className="outreach-email__subject">{outreachEmail.subject}</span>
            </div>
            <button className="btn-icon">
              <i className="fas fa-expand" />
            </button>
          </div>
          <textarea
            className="outreach-email__body"
            value={emailBody}
            onChange={e => setEmailBody(e.target.value)}
          />
          <div className="outreach-email__footer">
            <button
              className="btn-secondary btn-secondary--sm outreach-send-all-btn"
              onClick={() => deductCredits(totalCount)}
            >
              <i className="fas fa-mail-bulk" />
              Send to All ({totalCount} Influencers)
              <CreditBadge cost={totalCount} per=" total" className="outreach-credit-badge" />
            </button>
            <button
              className="btn-primary btn-primary--sm"
              onClick={() => deductCredits(1)}
            >
              <i className="fas fa-paper-plane" /> Send
              <CreditBadge cost={1} className="outreach-credit-badge outreach-credit-badge--light" />
            </button>
          </div>
        </div>
      </div>
      </div>{/* end outreach-body-wrap */}
    </>
  );
}

// ── Rich Text Editor ─────────────────────────────────────────────────────────
interface RteProps {
  value: string;
  onChange: (html: string) => void;
  onAIGenerate: () => void;
  isGenerating: boolean;
}

function RichTextEditor({ value, onChange, onAIGenerate, isGenerating }: RteProps) {
  const editorRef  = useRef<HTMLDivElement>(null);
  const lastProp   = useRef(value);
  const mounted    = useRef(false);

  // Mount: write initial HTML into the contentEditable
  useLayoutEffect(() => {
    if (editorRef.current && !mounted.current) {
      editorRef.current.innerHTML = value.replace(/\n/g, '<br>');
      lastProp.current = value;
      mounted.current  = true;
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // External change (AI generation): push into DOM without losing caret
  useEffect(() => {
    if (!editorRef.current || !mounted.current) return;
    if (value !== lastProp.current) {
      editorRef.current.innerHTML = value.replace(/\n/g, '<br>');
      lastProp.current = value;
    }
  }, [value]);

  const exec = (cmd: string, val?: string) => {
    // eslint-disable-next-line
    (document as any).execCommand(cmd, false, val ?? undefined);
    editorRef.current?.focus();
  };

  const handleInput = () => {
    if (!editorRef.current) return;
    lastProp.current = editorRef.current.innerHTML;
    onChange(editorRef.current.innerHTML);
  };

  const insertLink = (e: React.MouseEvent) => {
    e.preventDefault();
    const url = window.prompt('Enter URL:');
    if (url) exec('createLink', url);
  };

  return (
    <div className="seq-rte">
      {/* Editable area */}
      <div
        ref={editorRef}
        className="seq-rte__editor"
        contentEditable
        onInput={handleInput}
        onBlur={handleInput}
        data-placeholder="Email body…"
        suppressContentEditableWarning
      />

      {/* Toolbar — bottom */}
      <div className="seq-rte__toolbar">
        <button type="button" className="seq-rte__tool" title="Bold"
          onMouseDown={e => { e.preventDefault(); exec('bold'); }}>
          <i className="fas fa-bold" />
        </button>
        <button type="button" className="seq-rte__tool" title="Italic"
          onMouseDown={e => { e.preventDefault(); exec('italic'); }}>
          <i className="fas fa-italic" />
        </button>
        <button type="button" className="seq-rte__tool" title="Underline"
          onMouseDown={e => { e.preventDefault(); exec('underline'); }}>
          <i className="fas fa-underline" />
        </button>
        <div className="seq-rte__sep" />
        <button type="button" className="seq-rte__tool" title="Bullet list"
          onMouseDown={e => { e.preventDefault(); exec('insertUnorderedList'); }}>
          <i className="fas fa-list-ul" />
        </button>
        <button type="button" className="seq-rte__tool" title="Numbered list"
          onMouseDown={e => { e.preventDefault(); exec('insertOrderedList'); }}>
          <i className="fas fa-list-ol" />
        </button>
        <div className="seq-rte__sep" />
        <button type="button" className="seq-rte__tool" title="Insert link"
          onMouseDown={insertLink}>
          <i className="fas fa-link" />
        </button>
        <div className="seq-rte__spacer" />
        <button
          type="button"
          className={`seq-rte__ai-btn${isGenerating ? ' seq-rte__ai-btn--loading' : ''}`}
          onClick={onAIGenerate}
          disabled={isGenerating}
        >
          {isGenerating
            ? <><i className="fas fa-spinner fa-spin" /> Generating…</>
            : <><i className="fas fa-magic" /> Generate with AI</>
          }
        </button>
      </div>
    </div>
  );
}

// ── Sequences panel ───────────────────────────────────────────────────────────
const AI_EMAIL_TEMPLATES: Record<string, string> = {
  'Intro Email':
    "Hi {firstName},\n\nI hope this finds you well! I'm reaching out from {Brand} — we're building something exciting and genuinely believe your audience would love what we're working on.\n\nWe'd love to explore a collaboration that brings real value to your followers. Would you be open to a quick chat?\n\nWarm regards,\n{SenderName}",
  'Follow-up 1':
    "Hi {firstName},\n\nI wanted to gently follow up on my last message about the {Brand} collaboration. I know your inbox gets busy!\n\nI genuinely think this could be a great fit, and I'd love to share more details whenever you're ready.\n\nBest,\n{SenderName}",
  'Follow-up 2':
    "Hi {firstName},\n\nThis is my final follow-up — I don't want to clutter your inbox! Our campaign window is closing soon, so I wanted to reach out one last time.\n\nIf you're interested, just reply and I'll send full details right away.\n\nThanks so much for your time,\n{SenderName}",
  'Negotiation':
    "Hi {firstName},\n\nThank you so much for your interest in the {Brand} campaign — we're really excited to work together!\n\nWe'd love to propose a collaboration featuring [deliverable type] at a rate of {Rate}. The campaign runs [dates] and we're happy to give you full creative freedom.\n\nDoes this work for you? I'm happy to hop on a call to discuss details!\n\nBest,\n{SenderName}",
  'Campaign Invite':
    "Hi {firstName},\n\nWe're thrilled to officially invite you to join the {Brand} campaign! 🎉\n\nPlease find the campaign brief, contract, and next steps below. Once you're ready, simply sign and we'll kick everything off together.\n\nSo excited to have you on board!\n\nWarm regards,\n{SenderName}",
};

function SequencesPanel() {
  const { injectMessage } = useChatContext();
  const { deductCredits } = useCredits();
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  const [steps, setSteps] = useState([
    { id: 's1', name: 'Intro Email',     delayDays: 0,  from: 'sarah@brand.com', subject: 'Exciting collaboration opportunity with {Brand}!',  body: 'Hi {firstName},\n\nI hope this message finds you well. I wanted to reach out about an exciting opportunity to collaborate with {Brand}...',  enabled: true  },
    { id: 's2', name: 'Follow-up 1',     delayDays: 3,  from: 'sarah@brand.com', subject: 'Following up — {Brand} collaboration',              body: 'Hi {firstName},\n\nJust circling back on my previous message about the {Brand} campaign. I know things can get busy!',                    enabled: true  },
    { id: 's3', name: 'Follow-up 2',     delayDays: 7,  from: 'sarah@brand.com', subject: 'Last check-in from {Brand}',                        body: 'Hi {firstName},\n\nI wanted to reach out one more time regarding the collaboration opportunity with {Brand}.',                            enabled: true  },
    { id: 's4', name: 'Negotiation',     delayDays: 14, from: 'sarah@brand.com', subject: 'Campaign details & offer — {Brand}',                body: 'Hi {firstName},\n\nThanks for your interest! Here are the campaign details and our proposed rate for the {Brand} collaboration...',          enabled: false },
    { id: 's5', name: 'Campaign Invite', delayDays: 21, from: 'sarah@brand.com', subject: 'Official campaign invite — {Brand}',                body: "Hi {firstName},\n\nWe're thrilled to officially invite you to join the {Brand} campaign! Please find the brief and next steps below.",      enabled: false },
  ]);

  const updateStep = (id: string, field: string, value: string | number | boolean) => {
    setSteps(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const addStep = () => {
    const newStep = { id: `s${Date.now()}`, name: 'New Step', delayDays: 30, from: 'sarah@brand.com', subject: '', body: '', enabled: true };
    setSteps(prev => [...prev, newStep]);
  };

  const runSequence = () => {
    const enabledCount = steps.filter(s => s.enabled).length;
    deductCredits(enabledCount * 2);
    injectMessage({
      id: 'seq-run-confirm',
      role: 'agent',
      type: 'text',
      content: `Ready to run the sequence with ${enabledCount} active steps. This will send emails to all shortlisted influencers on the configured schedule. Confirm?`,
      actionLabel: 'Run Sequence',
    });
  };

  const generateAI = (stepId: string, stepName: string) => {
    setGeneratingId(stepId);
    setTimeout(() => {
      const generated = AI_EMAIL_TEMPLATES[stepName]
        ?? "Hi {firstName},\n\nI'm reaching out on behalf of {Brand} regarding an exciting collaboration opportunity tailored for your audience.\n\nLooking forward to connecting!\n\nBest,\n{SenderName}";
      updateStep(stepId, 'body', generated);
      setGeneratingId(null);
    }, 1800);
  };

  return (
    <div className="outreach-body--padded seq-builder">
      {/* Header: title ←→ buttons, full width */}
      <div className="seq-builder__header">
        <span className="sequences-list__title">Email Sequence</span>
        <div className="seq-builder__header-actions">
          <button className="btn-secondary btn-secondary--sm" onClick={addStep}>
            <i className="fas fa-plus" /> Add Step
          </button>
          <button className="btn-primary btn-primary--sm" onClick={runSequence}>
            <i className="fas fa-play" /> Run Sequence
            <CreditBadge cost={steps.filter(s => s.enabled).length * 2} per=" total" className="outreach-credit-badge outreach-credit-badge--light" />
          </button>
        </div>
      </div>

      {/* Step cards with connector arrows between them */}
      <div className="seq-step-list">
        {steps.map((step, idx) => (
          <Fragment key={step.id}>
            {/* Arrow connector between cards */}
            {idx > 0 && (
              <div className="seq-step-connector">
                <div className="seq-step-connector__line" />
                <div className="seq-step-connector__arrow" />
              </div>
            )}

            <div className={`seq-step-card ${!step.enabled ? 'seq-step-card--disabled' : ''}`}>
              <div className="seq-step-card__header">
                <div className="seq-step-card__left">
                  <span className="seq-step-card__num">{idx + 1}</span>
                  <span className="seq-step-card__name">{step.name}</span>
                  {idx > 0 && (
                    <span className="seq-step-card__delay">
                      <i className="far fa-clock" />
                      Day&nbsp;
                      <input
                        type="number" min={1} max={90}
                        className="seq-step-card__delay-input"
                        value={step.delayDays}
                        onChange={e => updateStep(step.id, 'delayDays', Number(e.target.value))}
                      />
                    </span>
                  )}
                </div>
                <button
                  className={`settings-toggle ${step.enabled ? 'settings-toggle--on' : ''}`}
                  onClick={() => updateStep(step.id, 'enabled', !step.enabled)}
                  aria-label="Toggle step"
                >
                  <span className="settings-toggle__knob" />
                </button>
              </div>

              {step.enabled && (
                <div className="seq-step-card__body">
                  <div className="seq-step-card__field">
                    <label className="seq-step-card__label">From</label>
                    <select
                      className="ds-input seq-step-card__from"
                      value={step.from}
                      onChange={e => updateStep(step.id, 'from', e.target.value)}
                    >
                      <option value="sarah@brand.com">sarah@brand.com</option>
                      <option value="hello@brand.com">hello@brand.com</option>
                      <option value="partnerships@brand.com">partnerships@brand.com</option>
                    </select>
                  </div>
                  <div className="seq-step-card__field">
                    <label className="seq-step-card__label">Subject</label>
                    <input
                      className="ds-input seq-step-card__subject"
                      placeholder="Subject line…"
                      value={step.subject}
                      onChange={e => updateStep(step.id, 'subject', e.target.value)}
                    />
                  </div>
                  <div className="seq-step-card__field">
                    <label className="seq-step-card__label">Body</label>
                    <RichTextEditor
                      value={step.body}
                      onChange={html => updateStep(step.id, 'body', html)}
                      onAIGenerate={() => generateAI(step.id, step.name)}
                      isGenerating={generatingId === step.id}
                    />
                  </div>
                </div>
              )}
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}

// ── Mock data for the three panels ───────────────────────────────────────────

const FOLLOWUP_DRAFT = {
  subject: 'Following up — Happy Oats collaboration',
  body: `Hi {firstName},

I wanted to follow up on my previous message about the Happy Oats collaboration. I know things can get busy, so I'll keep this brief!

We're still very excited about working together and have a campaign brief ready to share whenever you have a moment.

Would you be open to a quick 15-minute call this week?

Best,
Ran
Happy Oats`,
};

const CAMPAIGN_INVITE_BODY = `Hi {firstName},

We're thrilled to officially invite you to join the Happy Oats Spring Campaign! 🎉

Here are the details:

📋 Deliverables: 2 × Instagram posts + 1 × Reel
📅 Campaign Period: April 15 – May 30
💰 Payment: $12,000 flat fee
✍️ Full creative freedom within our brand guidelines

To confirm your spot, please review and sign the contract linked below and we'll get everything kicked off right away.

So excited to work together!

Warm regards,
Ran
Happy Oats`;

interface ConvMsg { id: string; direction: 'sent' | 'received'; text: string; time: string; }

const REPLY_CONVERSATIONS: Record<number, ConvMsg[]> = {
  1: [
    { id: 'm1s', direction: 'sent',     text: "Hi Jenny! I hope this message finds you well. My name is Ran from Happy Oats. We absolutely love your family and morning routine content — it's exactly the authentic voice we're looking for our upcoming spring campaign. Would you be open to a collaboration?", time: 'Mar 14, 10:22 AM' },
    { id: 'm1r', direction: 'received', text: "Hi Ran! Thanks so much for reaching out — I actually love Happy Oats! I'd definitely be open to learning more about what the collaboration looks like 😊", time: 'Mar 14, 2:15 PM' },
    { id: 'm2s', direction: 'sent',     text: "That's amazing to hear! We're looking for 2 Instagram posts and 1 Reel featuring our new oat range in a real morning routine setting. The campaign runs April–May and we give full creative freedom. Does that sound like a fit?", time: 'Mar 14, 3:01 PM' },
    { id: 'm2r', direction: 'received', text: "Sounds great! What's the compensation package looking like? And do I have full creative control over the styling and messaging?", time: '2h ago' },
  ],
  2: [
    { id: 'm1s', direction: 'sent',     text: "Hi Alex! I'm reaching out from Happy Oats — we came across your lifestyle content and think you'd be a perfect fit for our spring campaign. Would you be interested in hearing more?", time: 'Mar 12, 9:00 AM' },
    { id: 'm1r', direction: 'received', text: "Sounds interesting! What's the compensation?", time: '1d ago' },
  ],
};

// ── Follow Ups panel ──────────────────────────────────────────────────────────
function FollowUpsPanel() {
  const FOLLOWUPS = [
    { id: 1, name: 'Sofia Richie',  avatar: 'https://i.pravatar.cc/150?img=9',  email: 'sofia@email.com',  daysAgo: 3, status: 'pending' },
    { id: 2, name: 'James Carter',  avatar: 'https://i.pravatar.cc/150?img=11', email: 'james@email.com',  daysAgo: 5, status: 'pending' },
    { id: 3, name: 'Mia Thompson',  avatar: 'https://i.pravatar.cc/150?img=15', email: 'mia@email.com',    daysAgo: 7, status: 'sent'    },
  ];

  const [selected, setSelected] = useState(FOLLOWUPS[0].id);
  const [followupFilter, setFollowupFilter] = useState('All');
  const { deductCredits } = useCredits();
  const pendingCount = FOLLOWUPS.filter(f => f.status === 'pending').length;
  const sel = FOLLOWUPS.find(f => f.id === selected)!;

  const filteredFollowups = FOLLOWUPS.filter(fu => {
    if (followupFilter === 'All') return true;
    if (followupFilter === 'Pending') return fu.status === 'pending';
    if (followupFilter === 'Sent') return fu.status === 'sent';
    return true;
  });

  return (
    <div className="outreach-body-wrap">
      <div className="outreach-body">

        {/* Left: influencer list */}
        <div className="outreach-inf-list">
          <div className="outreach-inf-list__header">
            <span className="ds-body2">{filteredFollowups.length} Follow Ups</span>
            <ViewControlDropdown
              label="Show"
              value={followupFilter}
              options={['All', 'Pending', 'Sent']}
              onChange={v => setFollowupFilter(v)}
            />
          </div>
          {filteredFollowups.map(fu => (
            <div
              key={fu.id}
              className={`outreach-inf-item ${selected === fu.id ? 'outreach-inf-item--active' : ''}`}
              onClick={() => setSelected(fu.id)}
            >
              <img src={fu.avatar} alt={fu.name} className="outreach-inf-item__avatar" />
              <div className="outreach-inf-item__info">
                <div className="outreach-inf-item__name">{fu.name}</div>
                <div className="outreach-inf-item__email">
                  <i className="far fa-clock" /> No reply · {fu.daysAgo}d ago
                </div>
              </div>
              <span className={`sequence-badge sequence-badge--${fu.status}`} style={{ marginLeft: 'auto', flexShrink: 0 }}>
                {fu.status.charAt(0).toUpperCase() + fu.status.slice(1)}
              </span>
            </div>
          ))}
        </div>

        {/* Right: follow-up email draft */}
        <div className="outreach-email">
          <div className="outreach-email__header">
            <div className="outreach-email__header-rows">
              <div className="outreach-email__subject-row">
                <span className="outreach-email__subject-label">To:</span>
                <span className="outreach-email__subject">{sel.name} &lt;{sel.email}&gt;</span>
              </div>
              <div className="outreach-email__subject-row">
                <span className="outreach-email__subject-label">Subject:</span>
                <span className="outreach-email__subject">{FOLLOWUP_DRAFT.subject}</span>
              </div>
            </div>
            <span className={`sequence-badge sequence-badge--${sel.status}`} style={{ flexShrink: 0 }}>
              {sel.status.charAt(0).toUpperCase() + sel.status.slice(1)}
            </span>
          </div>
          <textarea
            key={selected}
            className="outreach-email__body"
            defaultValue={FOLLOWUP_DRAFT.body.replace('{firstName}', sel.name.split(' ')[0])}
          />
          <div className="outreach-email__footer">
            <button
              className="btn-secondary btn-secondary--sm outreach-send-all-btn"
              onClick={() => deductCredits(pendingCount)}
            >
              <i className="far fa-clock" /> Send All Follow-Ups ({pendingCount})
              <CreditBadge cost={pendingCount} per=" total" className="outreach-credit-badge" />
            </button>
            <button className="btn-primary btn-primary--sm" onClick={() => deductCredits(1)}>
              <i className="far fa-paper-plane" /> Send Follow-Up
              <CreditBadge cost={1} className="outreach-credit-badge outreach-credit-badge--light" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

// ── Replies panel ─────────────────────────────────────────────────────────────
function RepliesPanel() {
  const REPLIES = [
    { id: 1, name: 'Jenny Wilson',  avatar: 'https://i.pravatar.cc/150?img=32', preview: "Sounds great! What's the compensation package…",  time: '2h ago', unread: true  },
    { id: 2, name: 'Alex Martinez', avatar: 'https://i.pravatar.cc/150?img=12', preview: "Sounds interesting! What's the compensation?",       time: '1d ago', unread: false },
  ];

  const [selected, setSelected] = useState(REPLIES[0].id);
  const [replyText, setReplyText] = useState('');
  const [repliesFilter, setRepliesFilter] = useState('All');
  const threadRef = useRef<HTMLDivElement>(null);

  const filteredReplies = REPLIES.filter(r => {
    if (repliesFilter === 'All') return true;
    if (repliesFilter === 'Unread') return r.unread;
    if (repliesFilter === 'Read') return !r.unread;
    return true;
  });

  const sel = REPLIES.find(r => r.id === selected)!;
  const conversation = REPLY_CONVERSATIONS[selected] ?? [];

  // Scroll to bottom whenever the conversation changes
  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [selected]);

  return (
    <div className="outreach-body-wrap">
      <div className="outreach-body">

        {/* Left: conversation list */}
        <div className="outreach-inf-list">
          <div className="outreach-inf-list__header">
            <span className="ds-body2">{filteredReplies.length} Replies</span>
            <ViewControlDropdown
              label="Show"
              value={repliesFilter}
              options={['All', 'Unread', 'Read']}
              onChange={v => setRepliesFilter(v)}
            />
          </div>
          {filteredReplies.map(r => (
            <div
              key={r.id}
              className={`outreach-inf-item ${selected === r.id ? 'outreach-inf-item--active' : ''}`}
              onClick={() => setSelected(r.id)}
            >
              <img src={r.avatar} alt={r.name} className="outreach-inf-item__avatar" />
              <div className="outreach-inf-item__info">
                <div className="reply-item__name-row">
                  <span className="outreach-inf-item__name">{r.name}</span>
                  <span className="reply-item__time">{r.time}</span>
                </div>
                <div className="reply-item__preview">{r.preview}</div>
              </div>
              {r.unread && <span className="reply-item__dot" />}
            </div>
          ))}
        </div>

        {/* Right: chat thread */}
        <div className="chat-thread">
          {/* Header */}
          <div className="outreach-email__header">
            <div className="outreach-email__subject-row">
              <img src={sel.avatar} alt={sel.name} className="chat-thread__hdr-avatar" />
              <span className="outreach-email__subject">{sel.name}</span>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-thread__body" ref={threadRef}>
            {conversation.map(msg => (
              <div key={msg.id} className={`chat-bubble chat-bubble--${msg.direction}`}>
                <div className="chat-bubble__body">{msg.text}</div>
                <span className="chat-bubble__time">{msg.time}</span>
              </div>
            ))}
          </div>

          {/* Composer */}
          <div className="chat-thread__composer">
            <input
              className="chat-thread__composer-input"
              placeholder={`Reply to ${sel.name}…`}
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
            />
            <button className="btn-primary btn-primary--sm" disabled={!replyText.trim()}>
              <i className="far fa-paper-plane" /> Send
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

// ── Campaign Invites panel ────────────────────────────────────────────────────
function CampaignInvitesPanel() {
  const INVITES = [
    { id: 1, name: 'Jenny Wilson',  avatar: 'https://i.pravatar.cc/150?img=32', email: 'jenny@email.com',  status: 'accepted', date: 'Apr 2' },
    { id: 2, name: 'Sofia Richie',  avatar: 'https://i.pravatar.cc/150?img=9',  email: 'sofia@email.com',  status: 'pending',  date: 'Apr 3' },
    { id: 3, name: 'Alex Martinez', avatar: 'https://i.pravatar.cc/150?img=12', email: 'alex@email.com',   status: 'declined', date: 'Apr 1' },
  ];

  const [selected, setSelected] = useState(INVITES[0].id);
  const [invitesFilter, setInvitesFilter] = useState('All');
  const { deductCredits } = useCredits();
  const pendingCount = INVITES.filter(i => i.status === 'pending').length;
  const sel = INVITES.find(i => i.id === selected)!;

  const filteredInvites = INVITES.filter(inv => {
    if (invitesFilter === 'All') return true;
    return inv.status === invitesFilter.toLowerCase();
  });

  return (
    <div className="outreach-body-wrap">
      <div className="outreach-body">

        {/* Left: invite list */}
        <div className="outreach-inf-list">
          <div className="outreach-inf-list__header">
            <span className="ds-body2">{filteredInvites.length} Invites</span>
            <ViewControlDropdown
              label="Show"
              value={invitesFilter}
              options={['All', 'Pending', 'Accepted', 'Declined']}
              onChange={v => setInvitesFilter(v)}
            />
          </div>
          {filteredInvites.map(inv => (
            <div
              key={inv.id}
              className={`outreach-inf-item ${selected === inv.id ? 'outreach-inf-item--active' : ''}`}
              onClick={() => setSelected(inv.id)}
            >
              <img src={inv.avatar} alt={inv.name} className="outreach-inf-item__avatar" />
              <div className="outreach-inf-item__info">
                <div className="outreach-inf-item__name">{inv.name}</div>
                <div className="outreach-inf-item__email">
                  <i className="far fa-calendar-check" /> Invited {inv.date}
                </div>
              </div>
              <span className={`sequence-badge sequence-badge--${inv.status}`} style={{ marginLeft: 'auto', flexShrink: 0 }}>
                {inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
              </span>
            </div>
          ))}
        </div>

        {/* Right: invite email */}
        <div className="outreach-email">
          <div className="outreach-email__header">
            <div className="outreach-email__header-rows">
              <div className="outreach-email__subject-row">
                <span className="outreach-email__subject-label">To:</span>
                <span className="outreach-email__subject">{sel.name} &lt;{sel.email}&gt;</span>
              </div>
              <div className="outreach-email__subject-row">
                <span className="outreach-email__subject-label">Subject:</span>
                <span className="outreach-email__subject">Official Campaign Invite — Happy Oats Spring Campaign</span>
              </div>
            </div>
            <span className={`sequence-badge sequence-badge--${sel.status}`} style={{ flexShrink: 0 }}>
              {sel.status.charAt(0).toUpperCase() + sel.status.slice(1)}
            </span>
          </div>
          <textarea
            key={selected}
            className="outreach-email__body"
            defaultValue={CAMPAIGN_INVITE_BODY.replace('{firstName}', sel.name.split(' ')[0])}
          />
          <div className="outreach-email__footer">
            <button
              className="btn-secondary btn-secondary--sm outreach-send-all-btn"
              onClick={() => deductCredits(pendingCount)}
            >
              <i className="far fa-calendar-check" /> Send All Invites ({pendingCount})
              <CreditBadge cost={pendingCount} per=" total" className="outreach-credit-badge" />
            </button>
            <button className="btn-primary btn-primary--sm" onClick={() => deductCredits(1)}>
              <i className="far fa-calendar-check" /> Send Invite
              <CreditBadge cost={1} className="outreach-credit-badge outreach-credit-badge--light" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

// ── Main Outreach page ────────────────────────────────────────────────────────
export function Outreach() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const campaign = campaigns.find(c => c.id === id);

  // Derive active tab from URL — default to 'outreach'
  const searchParams = new URLSearchParams(location.search);
  const activeTab = searchParams.get('tab') ?? 'outreach';

  // Per-tab automation state: true = has an active automated sequence
  const [automations] = useState<Record<string, boolean>>({
    outreach:           false,
    followups:          false,
    replies:            false,
    sequences:          true,   // sequences tab always has automation by definition
    'campaign-invites': false,
  });

  const isAutomated = !!automations[activeTab];

  function renderPanel() {
    switch (activeTab) {
      case 'sequences':        return <SequencesPanel />;
      case 'followups':        return <FollowUpsPanel />;
      case 'replies':          return <RepliesPanel />;
      case 'campaign-invites': return <CampaignInvitesPanel />;
      default:                 return <OutreachPanel />;
    }
  }

  // Map URL tab → AgentContext so the chat brain knows which section we're in
  const tabToContext: Record<string, AgentContext> = {
    outreach:          'outreach',
    sequences:         'sequences',
    followups:         'followups',
    replies:           'replies',
    'campaign-invites':'campaign-invites',
  };
  const chatContext: AgentContext = tabToContext[activeTab] ?? 'outreach';

  return (
    <div className="app-shell">
      <Sidebar mode="campaign" campaignName={campaign?.name} />
      <div className="split-view">

        {/* ── Live AI chat panel ── */}
        <ChatPanel
          context={chatContext}
          onAction={action => { console.log('Chat action:', action); }}
        />

        {/* Outreach Main */}
        <main className="split-view__main outreach-main">

          {/* ── Top bar: tabs + automation controls ── */}
          <div className="outreach-topbar">

            {/* Tab strip */}
            <div className="outreach-tabs">
              {[
                { tab: 'outreach',         label: 'Outreach',         icon: 'far fa-paper-plane'      },
                { tab: 'followups',        label: 'Follow Ups',       icon: 'far fa-clock'            },
                { tab: 'replies',          label: 'Replies',          icon: 'far fa-comment'          },
                { tab: 'campaign-invites', label: 'Campaign Invites', icon: 'far fa-calendar-check'   },
                { tab: 'sequences',        label: 'Sequences',        icon: 'far fa-list-alt'         },
              ].map(({ tab, label, icon }) => (
                <button
                  key={tab}
                  className={`outreach-tab${activeTab === tab ? ' outreach-tab--active' : ''}`}
                  onClick={() => navigate(`/agent/${id}/outreach?tab=${tab}`)}
                >
                  <i className={icon} />
                  {label}
                  {tab === 'sequences' && automations['sequences'] && (
                    <span className="outreach-tab__dot" />
                  )}
                </button>
              ))}
            </div>

            {/* Automation controls */}
            <div className="outreach-tab-actions">
              <span className={`outreach-automation-chip${isAutomated ? ' outreach-automation-chip--on' : ''}`}>
                <i className={`fas ${isAutomated ? 'fa-check-circle' : 'fa-circle'}`} />
                {isAutomated ? 'Automated' : 'No Automation'}
              </span>
              <button
                className="btn-secondary btn-secondary--sm"
                onClick={() => navigate(`/agent/${id}/outreach?tab=sequences`)}
              >
                <i className="far fa-edit" />
                Edit Automation
              </button>
            </div>

          </div>

          {/* Tab content */}
          {renderPanel()}
        </main>
      </div>
    </div>
  );
}
