import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { ChatPanel } from '../components/agent/ChatPanel';
import { CreditBadge } from '../components/ui/CreditBadge';
import { campaigns, influencers, agentMemoryPreferences } from '../data/mockData';
import { useChatContext } from '../components/agent/ChatContext';
import { useCredits } from '../context/CreditsContext';
import './AgentDashboard.css';

const ACTION_ITEMS = [
  {
    id: 'a1',
    title: 'Invite Influencers to Campaign',
    desc: '1 new influencer can be invited to the campaign',
    actionLabel: 'Invite',
    lastUpdate: 'Last update: 01/02/2025',
    creditCost: 2,
    creditPer: '/ invite',
  },
  {
    id: 'a2',
    title: 'Send Follow Up Emails',
    desc: '3 influencers require a follow up email',
    actionLabel: 'Send',
    lastUpdate: 'Last update: 01/02/2025',
    creditCost: 1,
    creditPer: '/ email',
  },
  {
    id: 'a3',
    title: 'Reply to Influencers',
    desc: '3 influencers replied to your initial outreach',
    actionLabel: 'Send',
    lastUpdate: 'Last update: 01/02/2025',
    creditCost: 1,
    creditPer: '/ reply',
  },
];

const LOG_ENTRIES = [
  // ── Discover ──
  { id: 'l01', timestamp: 'Oct 20, 09:14AM', action: 'Discovery Search Run',     actionType: 'discover',  influencer: '—',                 doneBy: 'Healthy Morning Agent', stage: 'discover',  status: 'completed' },
  { id: 'l02', timestamp: 'Oct 20, 09:15AM', action: 'Profile Matched',          actionType: 'discover',  influencer: 'Lauren Cohen',      doneBy: 'Healthy Morning Agent', stage: 'discover',  status: 'completed' },
  { id: 'l03', timestamp: 'Oct 20, 09:15AM', action: 'Profile Matched',          actionType: 'discover',  influencer: 'Jenny Wilson',      doneBy: 'Healthy Morning Agent', stage: 'discover',  status: 'completed' },
  { id: 'l04', timestamp: 'Oct 20, 09:16AM', action: 'Profile Matched',          actionType: 'discover',  influencer: 'Robert Fox',        doneBy: 'Healthy Morning Agent', stage: 'discover',  status: 'completed' },
  { id: 'l05', timestamp: 'Oct 20, 09:17AM', action: 'Influencer Shortlisted',   actionType: 'discover',  influencer: 'Dianne Russell',    doneBy: 'email@email.com',       stage: 'discover',  status: 'completed' },
  { id: 'l06', timestamp: 'Oct 20, 09:18AM', action: 'Profile Rejected',         actionType: 'discover',  influencer: 'Wade Warren',       doneBy: 'email@email.com',       stage: 'discover',  status: 'skipped'   },
  // ── Vet ──
  { id: 'l07', timestamp: 'Oct 20, 10:02AM', action: 'Vetting Analysis Run',     actionType: 'vet',       influencer: 'Lauren Cohen',      doneBy: 'Healthy Morning Agent', stage: 'vet',       status: 'completed' },
  { id: 'l08', timestamp: 'Oct 20, 10:03AM', action: 'Brand Safety Check',       actionType: 'vet',       influencer: 'Jenny Wilson',      doneBy: 'Healthy Morning Agent', stage: 'vet',       status: 'completed' },
  { id: 'l09', timestamp: 'Oct 20, 10:04AM', action: 'Audience Analysis',        actionType: 'vet',       influencer: 'Robert Fox',        doneBy: 'Healthy Morning Agent', stage: 'vet',       status: 'completed' },
  { id: 'l10', timestamp: 'Oct 20, 10:05AM', action: 'Competitor Check',         actionType: 'vet',       influencer: 'Esther Howard',     doneBy: 'Healthy Morning Agent', stage: 'vet',       status: 'completed' },
  { id: 'l11', timestamp: 'Oct 20, 10:06AM', action: 'Vetting Flagged',          actionType: 'vet',       influencer: 'Savannah Nguyen',   doneBy: 'Healthy Morning Agent', stage: 'vet',       status: 'pending'   },
  // ── Outreach ──
  { id: 'l1',  timestamp: 'Oct 21, 12:30AM', action: 'Outreach Email Sent',      actionType: 'outreach',  influencer: 'Jane Cooper',       doneBy: 'Healthy Morning Agent', stage: 'outreach',  status: 'completed' },
  { id: 'l4',  timestamp: 'Oct 21, 12:30AM', action: 'Outreach Email Sent',      actionType: 'outreach',  influencer: 'Savannah Nguyen',   doneBy: 'Healthy Morning Agent', stage: 'outreach',  status: 'completed' },
  { id: 'l5',  timestamp: 'Oct 21, 12:30AM', action: 'Outreach Email Sent',      actionType: 'outreach',  influencer: 'Devon Lane',        doneBy: 'Healthy Morning Agent', stage: 'outreach',  status: 'pending'   },
  { id: 'l6',  timestamp: 'Oct 21, 12:31AM', action: 'Reply Received',           actionType: 'reply',     influencer: 'Jenny Wilson',      doneBy: 'Influencer',            stage: 'outreach',  status: 'completed' },
  { id: 'l12', timestamp: 'Oct 21, 12:55AM', action: 'Follow-up Sent',           actionType: 'followup',  influencer: 'Esther Howard',     doneBy: 'Healthy Morning Agent', stage: 'outreach',  status: 'completed' },
  { id: 'l13', timestamp: 'Oct 21, 01:10AM', action: 'Reply Received',           actionType: 'reply',     influencer: 'Lauren Cohen',      doneBy: 'Influencer',            stage: 'outreach',  status: 'completed' },
  // ── Negotiate ──
  { id: 'l14', timestamp: 'Oct 21, 02:00AM', action: 'Negotiation Started',      actionType: 'negotiate', influencer: 'Jenny Wilson',      doneBy: 'Healthy Morning Agent', stage: 'negotiate', status: 'completed' },
  { id: 'l15', timestamp: 'Oct 21, 02:30AM', action: 'Counter Offer Received',   actionType: 'negotiate', influencer: 'Jenny Wilson',      doneBy: 'Influencer',            stage: 'negotiate', status: 'completed' },
  { id: 'l16', timestamp: 'Oct 21, 03:00AM', action: 'Deal Terms Agreed',        actionType: 'negotiate', influencer: 'Lauren Cohen',      doneBy: 'email@email.com',       stage: 'negotiate', status: 'completed' },
  { id: 'l17', timestamp: 'Oct 21, 03:15AM', action: 'Negotiation Started',      actionType: 'negotiate', influencer: 'Robert Fox',        doneBy: 'Healthy Morning Agent', stage: 'negotiate', status: 'pending'   },
  { id: 'l18', timestamp: 'Oct 21, 03:20AM', action: 'Rate Proposal Sent',       actionType: 'negotiate', influencer: 'Dianne Russell',    doneBy: 'Healthy Morning Agent', stage: 'negotiate', status: 'completed' },
  // ── Invite ──
  { id: 'l2',  timestamp: 'Oct 21, 12:30AM', action: 'Influencer Recruited',     actionType: 'accepted',  influencer: 'Courtney Henry',    doneBy: 'email@email.com',       stage: 'invite',    status: 'completed' },
  { id: 'l3',  timestamp: 'Oct 21, 12:30AM', action: 'Influencer Recruited',     actionType: 'accepted',  influencer: 'Brooklyn Simmons',  doneBy: 'email@email.com',       stage: 'invite',    status: 'completed' },
  { id: 'l7',  timestamp: 'Oct 21, 12:45AM', action: 'Invite Sent',              actionType: 'invite',    influencer: 'Dianne Russell',    doneBy: 'Healthy Morning Agent', stage: 'invite',    status: 'completed' },
  { id: 'l8',  timestamp: 'Oct 21, 01:02AM', action: 'Invite Accepted',          actionType: 'accepted',  influencer: 'Dianne Russell',    doneBy: 'Influencer',            stage: 'invite',    status: 'skipped'   },
  { id: 'l19', timestamp: 'Oct 21, 01:30AM', action: 'Invite Sent',              actionType: 'invite',    influencer: 'Jenny Wilson',      doneBy: 'Healthy Morning Agent', stage: 'invite',    status: 'completed' },
  { id: 'l20', timestamp: 'Oct 21, 02:10AM', action: 'Invite Accepted',          actionType: 'accepted',  influencer: 'Lauren Cohen',      doneBy: 'Influencer',            stage: 'invite',    status: 'completed' },
];

const STAT_ICONS: Record<string, string> = {
  Shortlisted: 'far fa-user',
  Contacted:   'far fa-envelope',
  Replied:     'far fa-comment',
  Invited:     'fas fa-external-link-alt',
  'Accepted Invite': 'far fa-check-circle',
};

const LOG_FILTER_STAGES = ['all', 'discover', 'vet', 'outreach', 'negotiate', 'invite'];

export function AgentDashboard() {
  const { id } = useParams();
  const campaign = campaigns.find(c => c.id === id);
  const { undoLastAction } = useChatContext();
  const { deductCredits } = useCredits();

  const shortlisted = influencers.filter(i => i.vettingStatus === 'approved').length;
  const contacted = 43;
  const replied    = 21;
  const invited    = 20;
  const accepted   = 15;
  const target     = 20;
  const progressPct = Math.round((accepted / target) * 100);

  const stats = [
    { label: 'Shortlisted',     value: shortlisted },
    { label: 'Contacted',       value: contacted },
    { label: 'Replied',         value: replied },
    { label: 'Invited',         value: invited },
    { label: 'Accepted Invite', value: accepted },
  ];

  // Log upgrade state
  const [undoneIds, setUndoneIds] = useState<string[]>([]);
  const [logFilter, setLogFilter] = useState<string>('all');

  // Memory panel state
  const [memoryOpen, setMemoryOpen] = useState(true);
  const [memoryPrefs, setMemoryPrefs] = useState<string[]>(agentMemoryPreferences);

  const removeMemoryPref = (idx: number) => setMemoryPrefs(prev => prev.filter((_, i) => i !== idx));

  const undoableIds = ['l6', 'l7', 'l8'];

  const filteredLog = LOG_ENTRIES.filter(entry => {
    if (logFilter === 'all') return true;
    return entry.stage === logFilter;
  });

  function getStatusBadgeClass(entry: typeof LOG_ENTRIES[0]) {
    if (undoneIds.includes(entry.id)) return 'log-status-badge log-status-badge--undone';
    switch (entry.status) {
      case 'completed': return 'log-status-badge log-status-badge--completed';
      case 'pending':   return 'log-status-badge log-status-badge--pending';
      case 'skipped':   return 'log-status-badge log-status-badge--skipped';
      default:          return 'log-status-badge';
    }
  }

  function getStatusLabel(entry: typeof LOG_ENTRIES[0]) {
    if (undoneIds.includes(entry.id)) return 'Undone';
    return entry.status.charAt(0).toUpperCase() + entry.status.slice(1);
  }

  return (
    <div className="app-shell">
      <Sidebar mode="campaign" campaignName={campaign?.name} />

      <div className="split-view">
        {/* ── AI Chat Panel ── */}
        <ChatPanel context="general" />

        {/* ── Dashboard Main ── */}
        <main className="dashboard-main">

          {/* KPIs Header */}
          <div className="dashboard-kpis">
            <div className="dashboard-kpis__left">
              <span className="dashboard-kpis__title">{campaign?.name ?? 'Campaign'} Agent Goal</span>
              <span className="dashboard-kpis__sub">
                Recruit {target} Influencers to the campaign {campaign?.name ?? ''}&nbsp;
                <i className="far fa-question-circle" />
              </span>
            </div>
            <div className="dashboard-kpis__right">
              <span className="dashboard-kpis__pct">{progressPct}% Completed</span>
              <span className="dashboard-kpis__sub">{accepted}/{target} Influencers Accepted a Campaign Invite</span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="dashboard-progress-wrap">
            <div className="dashboard-progress-bar">
              <div className="dashboard-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          {/* Stats row */}
          <div className="dashboard-stats">
            {stats.map(s => (
              <div key={s.label} className="dashboard-stat">
                <div className="dashboard-stat__icon-val">
                  <i className={`${STAT_ICONS[s.label]} dashboard-stat__icon`} />
                  <span className="dashboard-stat__val">{s.value}</span>
                </div>
                <span className="dashboard-stat__label">{s.label}</span>
              </div>
            ))}
          </div>

          {/* Scrollable content */}
          <div className="dashboard-body">

            {/* Actions For You */}
            <section className="dashboard-section">
              <h2 className="dashboard-section-title">Actions For You</h2>
              <div className="dashboard-action-list">
                {ACTION_ITEMS.map(item => (
                  <div key={item.id} className="action-row">
                    <span className="action-row__dot" />
                    <div className="action-row__body">
                      <span className="action-row__title">{item.title}</span>
                      <span className="action-row__desc">{item.desc}</span>
                    </div>
                    <div className="action-row__meta">
                      <div className="action-row__btn-group">
                        <CreditBadge cost={item.creditCost} per={item.creditPer} />
                        <button
                          className="action-row__btn"
                          onClick={() => deductCredits(item.creditCost)}
                        >
                          {item.actionLabel}
                        </button>
                      </div>
                      <span className="action-row__update">{item.lastUpdate}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Actions Log (Feature 2) */}
            <section className="dashboard-section">
              <h2 className="dashboard-section-title">Actions Log</h2>

              {/* Pill filter row */}
              <div className="log-filter-row">
                {LOG_FILTER_STAGES.map(stage => (
                  <button
                    key={stage}
                    className={`log-filter-pill ${logFilter === stage ? 'log-filter-pill--active' : ''}`}
                    onClick={() => setLogFilter(stage)}
                  >
                    {stage.charAt(0).toUpperCase() + stage.slice(1)}
                  </button>
                ))}
              </div>

              <div className="dashboard-log-wrap">
                <table className="dashboard-log-table">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Action</th>
                      <th>Influencer</th>
                      <th>Done By</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLog.map(entry => (
                      <tr key={entry.id} className={undoneIds.includes(entry.id) ? 'log-row--undone' : ''}>
                        <td className="log-table__ts">{entry.timestamp}</td>
                        <td>
                          <span className={`log-badge log-badge--${entry.actionType}`}>
                            {entry.action}
                          </span>
                        </td>
                        <td className="log-table__inf">{entry.influencer}</td>
                        <td className="log-table__doneby">{entry.doneBy}</td>
                        <td>
                          <span className={getStatusBadgeClass(entry)}>
                            {getStatusLabel(entry)}
                          </span>
                        </td>
                        <td className="log-table__actions">
                          {undoableIds.includes(entry.id) && !undoneIds.includes(entry.id) && (
                            <button
                              className="log-undo-btn"
                              onClick={() => {
                                setUndoneIds(prev => [...prev, entry.id]);
                                undoLastAction();
                              }}
                            >
                              Undo
                            </button>
                          )}
                          <button className="log-view-btn">View</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* ── Agent Memory Panel (Feature 6) ── */}
            <section className="dashboard-section">
              <button className="dashboard-section-toggle" onClick={() => setMemoryOpen(v => !v)}>
                <span className="dashboard-section-title" style={{ marginBottom: 0 }}>What the agent knows</span>
                <i className={`fas ${memoryOpen ? 'fa-chevron-up' : 'fa-chevron-down'} dashboard-toggle-chevron`} />
              </button>
              {memoryOpen && (
                <div className="memory-panel">
                  <div className="memory-panel__section">
                    <h4 className="memory-panel__subtitle">About this campaign</h4>
                    <div className="memory-kv-list">
                      {[
                        { k: 'Campaign name',    v: campaign?.name ?? '–' },
                        { k: 'Goal',             v: `Recruit ${target} influencers` },
                        { k: 'Target audience',  v: 'UK-based females, 25–35, parenting & wellness' },
                        { k: 'Content style',    v: 'Family-friendly, authentic, healthy living' },
                        { k: 'Budget',           v: '$15,000' },
                        { k: 'Status',           v: `${progressPct}% complete` },
                      ].map(({ k, v }) => (
                        <div key={k} className="memory-kv-row">
                          <span className="memory-kv-row__key">{k}</span>
                          <span className="memory-kv-row__val">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="memory-panel__section">
                    <h4 className="memory-panel__subtitle">Your preferences</h4>
                    <div className="memory-prefs-list">
                      {memoryPrefs.map((pref, idx) => (
                        <div key={idx} className="memory-pref-row">
                          <i className="fas fa-dot-circle memory-pref-row__dot" />
                          <span className="memory-pref-row__text">{pref}</span>
                          <button className="memory-pref-row__remove" onClick={() => removeMemoryPref(idx)} title="Remove">
                            <i className="fas fa-times" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>

          </div>
        </main>
      </div>
    </div>
  );
}
