import { useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { ChatPanel } from '../components/agent/ChatPanel';
import type { AgentContext } from '../components/agent/agentBrain';
import { influencers, campaigns, outreachEmail } from '../data/mockData';
import './Outreach.css';

// Maps URL ?tab= values → display label
const TABS: { tab: string; label: string }[] = [
  { tab: 'outreach',        label: 'Outreach' },
  { tab: 'sequences',       label: 'Sequences' },
  { tab: 'followups',       label: 'Follow Ups' },
  { tab: 'replies',         label: 'Replies' },
  { tab: 'campaign-invites',label: 'Campaign Invites' },
];

// ── Placeholder panel for tabs without built-out content ──────────────────────
function EmptyTabPanel({ label }: { label: string }) {
  return (
    <div className="outreach-empty-panel">
      <div className="outreach-empty-panel__icon">
        <i className="fa-regular fa-folder-open" />
      </div>
      <p className="outreach-empty-panel__title">No {label} yet</p>
      <p className="outreach-empty-panel__sub">
        {label} will appear here once the campaign gets going.
      </p>
    </div>
  );
}

// ── Outreach email editor (original content) ──────────────────────────────────
function OutreachPanel() {
  const [selectedInf, setSelectedInf] = useState(influencers[3].id);
  const [emailBody, setEmailBody] = useState(outreachEmail.body);
  const [sentCount] = useState(0);
  const shortlisted = influencers.filter(i => i.vettingStatus === 'approved');
  const totalCount = shortlisted.length;

  return (
    <>
      {/* Stats bar */}
      <div className="outreach-stats-bar">
        <div className="outreach-stats-bar__count">
          <span className="outreach-stats-bar__num">{sentCount} / {totalCount}</span>
          <span className="outreach-stats-bar__label">Emails Sent</span>
        </div>
        <div className="outreach-stats-bar__right">
          <button className="btn-secondary btn-secondary--sm">
            <i className="fa-solid fa-filter" /> Show Unsent
          </button>
        </div>
      </div>

      {/* Split: influencer list + email */}
      <div className="outreach-body">
        {/* Influencer list */}
        <div className="outreach-inf-list">
          <div className="outreach-inf-list__header">
            <span className="ds-body2">{totalCount} Influencers</span>
            <button className="btn-icon">
              <i className="fa-solid fa-magnifying-glass" />
            </button>
          </div>
          {shortlisted.map(inf => (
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
                    ? <><i className="fa-solid fa-envelope" /> {inf.email}</>
                    : <><i className="fa-solid fa-circle-exclamation" /> Missing Email</>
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
              <i className="fa-solid fa-expand" />
            </button>
          </div>
          <textarea
            className="outreach-email__body"
            value={emailBody}
            onChange={e => setEmailBody(e.target.value)}
          />
          <div className="outreach-email__footer">
            <button className="btn-secondary btn-secondary--sm outreach-send-all-btn">
              <i className="fa-solid fa-envelope-bulk" />
              Send to All ({totalCount} Influencers)
            </button>
            <button className="btn-primary btn-primary--sm">
              <i className="fa-solid fa-paper-plane" /> Send
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ── Sequences panel ───────────────────────────────────────────────────────────
function SequencesPanel() {
  const SEQUENCES = [
    { id: 1, name: 'Initial Outreach Sequence', steps: 3, status: 'Active', sent: 12, opened: 8 },
    { id: 2, name: 'Re-engagement Sequence',    steps: 2, status: 'Draft',  sent: 0,  opened: 0 },
  ];

  return (
    <div className="outreach-body outreach-body--padded">
      <div className="sequences-list">
        <div className="sequences-list__header">
          <span className="sequences-list__title">Email Sequences</span>
          <button className="btn-primary btn-primary--sm">
            <i className="fa-solid fa-plus" /> New Sequence
          </button>
        </div>
        {SEQUENCES.map(seq => (
          <div key={seq.id} className="sequence-card">
            <div className="sequence-card__left">
              <div className="sequence-card__name">{seq.name}</div>
              <div className="sequence-card__meta">
                <span><i className="fa-regular fa-list-check" /> {seq.steps} steps</span>
                <span><i className="fa-regular fa-paper-plane" /> {seq.sent} sent</span>
                <span><i className="fa-regular fa-envelope-open" /> {seq.opened} opened</span>
              </div>
            </div>
            <div className="sequence-card__right">
              <span className={`sequence-badge sequence-badge--${seq.status.toLowerCase()}`}>{seq.status}</span>
              <button className="btn-icon"><i className="fa-solid fa-ellipsis" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Follow Ups panel ──────────────────────────────────────────────────────────
function FollowUpsPanel() {
  const FOLLOWUPS = [
    { id: 1, name: 'Sofia Richie',  avatar: 'https://i.pravatar.cc/32?img=9',  daysAgo: 3, status: 'Pending' },
    { id: 2, name: 'James Carter',  avatar: 'https://i.pravatar.cc/32?img=11', daysAgo: 5, status: 'Pending' },
    { id: 3, name: 'Mia Thompson',  avatar: 'https://i.pravatar.cc/32?img=15', daysAgo: 7, status: 'Sent' },
  ];

  return (
    <div className="outreach-body outreach-body--padded">
      <div className="followups-list">
        <div className="sequences-list__header">
          <span className="sequences-list__title">Pending Follow Ups</span>
          <button className="btn-secondary btn-secondary--sm">
            <i className="fa-solid fa-envelope" /> Send All
          </button>
        </div>
        {FOLLOWUPS.map(fu => (
          <div key={fu.id} className="followup-row">
            <img src={fu.avatar} alt={fu.name} className="followup-row__avatar" />
            <div className="followup-row__info">
              <div className="followup-row__name">{fu.name}</div>
              <div className="followup-row__meta">No reply · {fu.daysAgo} days ago</div>
            </div>
            <span className={`sequence-badge sequence-badge--${fu.status.toLowerCase()}`}>{fu.status}</span>
            <button className="btn-primary btn-primary--sm followup-row__btn">
              <i className="fa-regular fa-paper-plane" /> Follow Up
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Replies panel ─────────────────────────────────────────────────────────────
function RepliesPanel() {
  const REPLIES = [
    { id: 1, name: 'Jenny Wilson',  avatar: 'https://i.pravatar.cc/32?img=5',  preview: "Hi! Thanks for reaching out, I'd love to...", time: '2h ago',  unread: true },
    { id: 2, name: 'Alex Martinez', avatar: 'https://i.pravatar.cc/32?img=12', preview: "Sounds interesting! What's the compensation?",  time: '1d ago',  unread: false },
  ];
  const [selected, setSelected] = useState<number | null>(REPLIES[0].id);

  return (
    <div className="outreach-body">
      {/* Reply list */}
      <div className="outreach-inf-list">
        <div className="outreach-inf-list__header">
          <span className="ds-body2">{REPLIES.length} Replies</span>
        </div>
        {REPLIES.map(r => (
          <div
            key={r.id}
            className={`reply-item ${selected === r.id ? 'outreach-inf-item--active' : ''}`}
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

      {/* Reply thread */}
      <div className="outreach-email reply-thread">
        {selected ? (
          <>
            <div className="outreach-email__header">
              <span className="outreach-email__subject">{REPLIES.find(r => r.id === selected)?.name}</span>
            </div>
            <div className="reply-thread__body">
              <div className="reply-bubble reply-bubble--inbound">
                <p>{REPLIES.find(r => r.id === selected)?.preview}</p>
              </div>
            </div>
            <div className="outreach-email__footer">
              <input className="reply-thread__input" placeholder="Write a reply..." />
              <button className="btn-primary btn-primary--sm">
                <i className="fa-solid fa-paper-plane" /> Send
              </button>
            </div>
          </>
        ) : (
          <EmptyTabPanel label="thread" />
        )}
      </div>
    </div>
  );
}

// ── Campaign Invites panel ────────────────────────────────────────────────────
function CampaignInvitesPanel() {
  const INVITES = [
    { id: 1, name: 'Jenny Wilson',  avatar: 'https://i.pravatar.cc/32?img=5',  status: 'Accepted', date: 'Apr 2' },
    { id: 2, name: 'Sofia Richie',  avatar: 'https://i.pravatar.cc/32?img=9',  status: 'Pending',  date: 'Apr 3' },
    { id: 3, name: 'Alex Martinez', avatar: 'https://i.pravatar.cc/32?img=12', status: 'Declined', date: 'Apr 1' },
  ];

  return (
    <div className="outreach-body outreach-body--padded">
      <div className="sequences-list">
        <div className="sequences-list__header">
          <span className="sequences-list__title">Campaign Invites</span>
          <button className="btn-primary btn-primary--sm">
            <i className="fa-solid fa-plus" /> Send Invite
          </button>
        </div>
        {INVITES.map(inv => (
          <div key={inv.id} className="followup-row">
            <img src={inv.avatar} alt={inv.name} className="followup-row__avatar" />
            <div className="followup-row__info">
              <div className="followup-row__name">{inv.name}</div>
              <div className="followup-row__meta">Invited {inv.date}</div>
            </div>
            <span className={`sequence-badge sequence-badge--${inv.status.toLowerCase()}`}>{inv.status}</span>
          </div>
        ))}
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

  function handleTabClick(tab: string) {
    navigate(`/agent/${id}/outreach?tab=${tab}`);
  }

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
          onAction={action => {
            // Handle CTA actions from chat (e.g. "Send All 8 Emails")
            console.log('Chat action:', action);
          }}
        />

        {/* Outreach Main */}
        <main className="split-view__main outreach-main">
          {/* Tab bar */}
          <div className="outreach-tabs">
            {TABS.map(({ tab, label }) => (
              <button
                key={tab}
                className={`outreach-tab ${activeTab === tab ? 'outreach-tab--active' : ''}`}
                onClick={() => handleTabClick(tab)}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {renderPanel()}
        </main>
      </div>
    </div>
  );
}
