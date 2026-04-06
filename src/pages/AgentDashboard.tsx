import { useParams } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { ChatPanel } from '../components/agent/ChatPanel';
import { campaigns, influencers } from '../data/mockData';
import './AgentDashboard.css';

const ACTION_ITEMS = [
  {
    id: 'a1',
    title: 'Invite Influencers to Campaign',
    desc: '1 new influencer can be invited to the campaign',
    actionLabel: 'Invite',
    lastUpdate: 'Last update: 01/02/2025',
  },
  {
    id: 'a2',
    title: 'Send Follow Up Emails',
    desc: '3 influencers require a follow up email',
    actionLabel: 'Send',
    lastUpdate: 'Last update: 01/02/2025',
  },
  {
    id: 'a3',
    title: 'Reply to Influencers',
    desc: '3 influencers replied to your initial outreach',
    actionLabel: 'Send',
    lastUpdate: 'Last update: 01/02/2025',
  },
];

const LOG_ENTRIES = [
  { id: 'l1', timestamp: 'Oct 21, 12:30AM', action: 'Influencer Recruited', actionType: 'accepted', influencer: 'Courtney Henry',   doneBy: 'email@email.com' },
  { id: 'l2', timestamp: 'Oct 21, 12:30AM', action: 'Outreach Email Sent',  actionType: 'outreach', influencer: 'Jane Cooper',       doneBy: 'Healthy Morning Agent' },
  { id: 'l3', timestamp: 'Oct 21, 12:30AM', action: 'Influencer Recruited', actionType: 'accepted', influencer: 'Brooklyn Simmons',  doneBy: 'email@email.com' },
  { id: 'l4', timestamp: 'Oct 21, 12:30AM', action: 'Outreach Email Sent',  actionType: 'outreach', influencer: 'Savannah Nguyen',   doneBy: 'Healthy Morning Agent' },
  { id: 'l5', timestamp: 'Oct 21, 12:30AM', action: 'Outreach Email Sent',  actionType: 'outreach', influencer: 'Devon Lane',        doneBy: 'Healthy Morning Agent' },
  { id: 'l6', timestamp: 'Oct 21, 12:31AM', action: 'Reply Received',       actionType: 'reply',    influencer: 'Jenny Wilson',      doneBy: 'Influencer' },
  { id: 'l7', timestamp: 'Oct 21, 12:45AM', action: 'Invite Sent',          actionType: 'invite',   influencer: 'Dianne Russell',    doneBy: 'Healthy Morning Agent' },
  { id: 'l8', timestamp: 'Oct 21, 01:02AM', action: 'Invite Accepted',      actionType: 'accepted', influencer: 'Dianne Russell',    doneBy: 'Influencer' },
];

const STAT_ICONS: Record<string, string> = {
  Shortlisted: 'fa-regular fa-user',
  Contacted:   'fa-regular fa-envelope',
  Replied:     'fa-regular fa-comment',
  Invited:     'fa-solid fa-arrow-up-right-from-square',
  'Accepted Invite': 'fa-regular fa-circle-check',
};

export function AgentDashboard() {
  const { id } = useParams();
  const campaign = campaigns.find(c => c.id === id);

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
                <i className="fa-regular fa-circle-question" />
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
                      <button className="action-row__btn">{item.actionLabel}</button>
                      <span className="action-row__update">{item.lastUpdate}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Actions Log */}
            <section className="dashboard-section">
              <h2 className="dashboard-section-title">Actions Log</h2>
              <div className="dashboard-log-wrap">
                <table className="dashboard-log-table">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Action</th>
                      <th>Influencer</th>
                      <th>Done By</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LOG_ENTRIES.map(entry => (
                      <tr key={entry.id}>
                        <td className="log-table__ts">{entry.timestamp}</td>
                        <td>
                          <span className={`log-badge log-badge--${entry.actionType}`}>
                            {entry.action}
                          </span>
                        </td>
                        <td className="log-table__inf">{entry.influencer}</td>
                        <td className="log-table__doneby">{entry.doneBy}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

          </div>
        </main>
      </div>
    </div>
  );
}
