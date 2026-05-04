import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { ChatPanel } from '../components/agent/ChatPanel';
import { ViewControlDropdown } from '../components/ui/ViewControlDropdown';
import { CreditBadge } from '../components/ui/CreditBadge';
import { InfluencerProfilePanel } from '../components/ui/InfluencerProfilePanel';
import type { Message } from '../components/agent/ChatMessage';
import { influencers, klearDiscoveryResults, campaigns, type Influencer } from '../data/mockData';
import { useCredits } from '../context/CreditsContext';
import './Candidates.css';

const PLATFORM_ICONS: Record<string, string> = {
  instagram: 'fab fa-instagram',
  tiktok:    'fab fa-tiktok',
  x:         'fab fa-twitter',
  youtube:   'fab fa-youtube',
  facebook:  'fab fa-facebook',
};

function PlatformIcon({ platform }: { platform: string }) {
  const cls = PLATFORM_ICONS[platform];
  if (!cls) return null;
  return <i className={`${cls} platform-icon platform-icon--${platform}`} />;
}

function InfluencerCard({ influencer, onApprove, onDecline, onRemove, onAvatarClick }: {
  influencer: Influencer;
  onApprove: (id: string) => void;
  onDecline: (id: string) => void;
  onRemove: (id: string) => void;
  onAvatarClick: (inf: Influencer) => void;
}) {
  const [vettingOpen, setVettingOpen] = useState(false);
  const [vettingRun, setVettingRun] = useState(false);
  const { deductCredits } = useCredits();

  const handleVettingToggle = () => {
    if (!vettingRun) {
      deductCredits(2);
      setVettingRun(true);
    }
    setVettingOpen(v => !v);
  };

  return (
    <div className={`inf-card ds-card ${influencer.vettingStatus === 'approved' ? 'inf-card--approved' : influencer.vettingStatus === 'declined' ? 'inf-card--declined' : ''}`}
      style={{ flexWrap: 'wrap' }}
    >
      <div className="inf-card__left">
        <img
            src={influencer.avatar}
            alt={influencer.name}
            className="inf-card__avatar"
            style={{ cursor: 'pointer' }}
            onClick={() => onAvatarClick(influencer)}
          />
        <div className="inf-card__info">
          <div className="inf-card__name-row">
            <span className="inf-card__name">{influencer.name}</span>
            <div className="inf-card__platforms">
              {influencer.platforms.map(p => <PlatformIcon key={p} platform={p} />)}
            </div>
          </div>
          <div className="inf-card__stats">
            <span><i className="fas fa-user" /> {influencer.followers} Followers</span>
            <span><i className="fas fa-bullseye" /> {influencer.audienceMatch}% Match</span>
            <span><i className="fas fa-chart-bar" /> {influencer.engagementRate}%</span>
            <span className="inf-card__score"><i className="fas fa-shield" /> {influencer.score}</span>
          </div>
          <div className="inf-card__actions">
            <button
              className={`inf-card__btn inf-card__btn--approve ${influencer.vettingStatus === 'approved' ? 'active' : ''}`}
              onClick={() => onApprove(influencer.id)}
              title="Approve"
            >
              <i className="fas fa-check" />
            </button>
            <button
              className={`inf-card__btn inf-card__btn--decline ${influencer.vettingStatus === 'declined' ? 'active' : ''}`}
              onClick={() => onDecline(influencer.id)}
              title="Decline"
            >
              <i className="fas fa-times" />
            </button>
            <button
              className="inf-card__btn inf-card__btn--remove"
              onClick={() => onRemove(influencer.id)}
              title="Remove"
            >
              <i className="fas fa-trash-alt" />
            </button>
          </div>
        </div>
      </div>
      <div className="inf-card__right">
        <div className="inf-card__category-badge">
          <i className="fas fa-star" />
          {influencer.category}
          <span className="inf-card__score-badge">{influencer.score}</span>
        </div>
        <p className="inf-card__reasoning">{influencer.reasoning}</p>
        <div className="inf-card__criteria">
          {influencer.criteria.map(c => (
            <span key={c} className="inf-card__criterion">
              <i className="fas fa-check" />
              {c}
            </span>
          ))}
        </div>
      </div>

      {/* Vetting score row */}
      <div className="inf-card__vetting-bar">
        <button className="inf-card__vetting-toggle" onClick={handleVettingToggle}>
          <i className="fas fa-shield-alt" />
          <span>Vetting scores</span>
          {influencer.brandSafety === 'flag' && (
            <span className="inf-card__vetting-warn" title="Brand safety flag">
              <i className="fas fa-exclamation-triangle" />
            </span>
          )}
          {!vettingRun && <CreditBadge cost={2} />}
          <i className={`fas ${vettingOpen ? 'fa-chevron-up' : 'fa-chevron-down'} inf-card__vetting-chevron`} />
        </button>
        {vettingOpen && (
          <div className="inf-card__vetting-scores">
            <div className="vetting-score-item">
              <span className="vetting-score-item__label">Authenticity</span>
              <span className={`vetting-score-item__val ${influencer.authenticityScore >= 85 ? 'vetting--green' : influencer.authenticityScore >= 70 ? 'vetting--amber' : 'vetting--red'}`}>
                {influencer.authenticityScore}/100
              </span>
            </div>
            <div className="vetting-score-item">
              <span className="vetting-score-item__label">Comment Sentiment</span>
              <span className={`vetting-score-item__val ${influencer.commentSentiment === 'positive' ? 'vetting--green' : influencer.commentSentiment === 'mixed' ? 'vetting--amber' : 'vetting--red'}`}>
                {influencer.commentSentiment.charAt(0).toUpperCase() + influencer.commentSentiment.slice(1)}
              </span>
            </div>
            <div className="vetting-score-item">
              <span className="vetting-score-item__label">Brand Safety</span>
              <span className={`vetting-score-item__val ${influencer.brandSafety === 'pass' ? 'vetting--green' : 'vetting--red'}`}>
                {influencer.brandSafety === 'pass' ? 'Pass' : 'Flagged'}
              </span>
            </div>
            <div className="vetting-score-item">
              <span className="vetting-score-item__label">AI Content Ratio</span>
              <span className={`vetting-score-item__val ${influencer.aiContentRatio <= 15 ? 'vetting--green' : influencer.aiContentRatio <= 30 ? 'vetting--amber' : 'vetting--red'}`}>
                {influencer.aiContentRatio}%
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function parseFollowers(s: string | undefined | null): number {
  if (!s) return 0;
  const n = parseFloat(s.replace(/[^0-9.]/g, ''));
  if (s.includes('M')) return n * 1e6;
  if (s.includes('K')) return n * 1e3;
  return n;
}

export function Candidates() {
  const { id } = useParams();
  const navigate = useNavigate();
  const campaign = campaigns.find(c => c.id === id);
  // Real Klear discovery results shown first, padded with mock pending candidates to reach 20+
  const pendingMock = influencers.filter(i => i.vettingStatus === 'pending');
  const combined = [...klearDiscoveryResults, ...pendingMock].slice(0, 20);
  const [infList, setInfList] = useState(combined);
  const [profilePanelInf, setProfilePanelInf] = useState<Influencer | null>(null);
  const [sortBy, setSortBy] = useState('Match Relevance');
  const [showFilter, setShowFilter] = useState('All');

  const approved = infList.filter(i => i.vettingStatus === 'approved').length;
  const declined = infList.filter(i => i.vettingStatus === 'declined').length;

  const handleApprove = (infId: string) => {
    setInfList(prev => prev.map(i =>
      i.id === infId ? { ...i, vettingStatus: 'approved' as const } : i
    ));
  };
  const handleDecline = (infId: string) => {
    setInfList(prev => prev.map(i =>
      i.id === infId ? { ...i, vettingStatus: 'declined' as const } : i
    ));
  };
  const handleRemove = (infId: string) => {
    setInfList(prev => prev.filter(i => i.id !== infId));
  };

  const displayedList = useMemo(() => {
    let list = [...infList];
    // Filter
    if (showFilter === 'Approved') list = list.filter(i => i.vettingStatus === 'approved');
    else if (showFilter === 'Declined') list = list.filter(i => i.vettingStatus === 'declined');
    else if (showFilter === 'Pending') list = list.filter(i => i.vettingStatus === 'pending');
    // Sort
    if (sortBy === 'Match Relevance') list.sort((a, b) => b.audienceMatch - a.audienceMatch);
    else if (sortBy === 'Influence') list.sort((a, b) => b.score - a.score);
    else if (sortBy === 'Total Followers') list.sort((a, b) => parseFollowers(b.followers) - parseFollowers(a.followers));
    else if (sortBy === 'Eng. Rate') list.sort((a, b) => b.engagementRate - a.engagementRate);
    return list;
  }, [infList, sortBy, showFilter]);

  // ── Inject a CTA message into the chat when enough influencers are approved ──
  const shortlistCta = useMemo<Message | null>(() => {
    if (approved < 3) return null;
    return {
      id: 'shortlist-cta',   // stable ID so the bubble is updated in-place, never duplicated
      role: 'agent',
      type: 'text',
      content: `You've approved ${approved} influencer${approved === 1 ? '' : 's'} — looking good! Ready to move them to the shortlist and start outreach?`,
      actionLabel: `Move ${approved} to Shortlist`,
    };
  }, [approved]);

  const handleChatAction = (action: string) => {
    if (action.startsWith('Move') && action.includes('Shortlist')) {
      navigate(`/agent/${id}/shortlist`);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar mode="campaign" campaignName={campaign?.name} />
      <div className="split-view">

        {/* ── Live AI chat panel ── */}
        <ChatPanel
          context="candidates"
          injectedMessage={shortlistCta}
          onAction={handleChatAction}
        />

        {/* ── Candidates list ── */}
        <main className="split-view__main">
          <div className="candidates-header">
            <div className="candidates-header__left">
              <span className="candidates-header__stat candidates-header__stat--approved">
                <i className="fas fa-check" /> <strong>{approved}</strong> Approved
              </span>
              <span className="candidates-header__stat candidates-header__stat--declined">
                <i className="fas fa-times" /> <strong>{declined}</strong> Declined
              </span>
            </div>
            <div className="candidates-header__right">
              <div className="candidates-header__controls">
                <ViewControlDropdown
                  label="Sort by"
                  value="Match Relevance"
                  options={['Match Relevance', 'Influence', 'Total Followers', 'Eng. Rate']}
                  onChange={setSortBy}
                />
                <ViewControlDropdown
                  label="Show"
                  value="All"
                  options={['All', 'Approved', 'Declined', 'Pending']}
                  onChange={setShowFilter}
                />
              </div>
            </div>
          </div>

          <div className="candidates-list">
            {displayedList.map(inf => (
              <InfluencerCard
                key={inf.id}
                influencer={inf}
                onApprove={handleApprove}
                onDecline={handleDecline}
                onRemove={handleRemove}
                onAvatarClick={(clickedInf) => setProfilePanelInf(clickedInf)}
              />
            ))}
          </div>
        </main>
      </div>
      <InfluencerProfilePanel
        influencer={profilePanelInf}
        onClose={() => setProfilePanelInf(null)}
        onApprove={handleApprove}
        onDecline={handleDecline}
      />
    </div>
  );
}
