import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { ChatPanel } from '../components/agent/ChatPanel';
import type { Message } from '../components/agent/ChatMessage';
import { influencers, campaigns, type Influencer } from '../data/mockData';
import './Candidates.css';

const PLATFORM_ICONS: Record<string, string> = {
  instagram: 'fa-brands fa-instagram',
  tiktok:    'fa-brands fa-tiktok',
  x:         'fa-brands fa-x-twitter',
  youtube:   'fa-brands fa-youtube',
  facebook:  'fa-brands fa-facebook',
};

function PlatformIcon({ platform }: { platform: string }) {
  const cls = PLATFORM_ICONS[platform];
  if (!cls) return null;
  return <i className={`${cls} platform-icon platform-icon--${platform}`} />;
}

function InfluencerCard({ influencer, onApprove, onDecline }: {
  influencer: Influencer;
  onApprove: (id: string) => void;
  onDecline: (id: string) => void;
}) {
  return (
    <div className={`inf-card ds-card ${influencer.vettingStatus === 'approved' ? 'inf-card--approved' : influencer.vettingStatus === 'declined' ? 'inf-card--declined' : ''}`}>
      <div className="inf-card__left">
        <img src={influencer.avatar} alt={influencer.name} className="inf-card__avatar" />
        <div className="inf-card__info">
          <div className="inf-card__name-row">
            <span className="inf-card__name">{influencer.name}</span>
            <div className="inf-card__platforms">
              {influencer.platforms.map(p => <PlatformIcon key={p} platform={p} />)}
            </div>
          </div>
          <div className="inf-card__stats">
            <span><i className="fa-solid fa-user" /> {influencer.followers} Followers</span>
            <span><i className="fa-solid fa-bullseye" /> {influencer.audienceMatch}% Match</span>
            <span><i className="fa-solid fa-chart-bar" /> {influencer.engagementRate}%</span>
            <span className="inf-card__score"><i className="fa-solid fa-shield" /> {influencer.score}</span>
          </div>
          <div className="inf-card__actions">
            <button
              className={`inf-card__btn inf-card__btn--approve ${influencer.vettingStatus === 'approved' ? 'active' : ''}`}
              onClick={() => onApprove(influencer.id)}
              title="Approve"
            >
              <i className="fa-solid fa-check" />
            </button>
            <button
              className={`inf-card__btn inf-card__btn--decline ${influencer.vettingStatus === 'declined' ? 'active' : ''}`}
              onClick={() => onDecline(influencer.id)}
              title="Decline"
            >
              <i className="fa-solid fa-xmark" />
            </button>
          </div>
        </div>
      </div>
      <div className="inf-card__right">
        <div className="inf-card__category-badge">
          <i className="fa-solid fa-star" />
          {influencer.category}
          <span className="inf-card__score-badge">{influencer.score}</span>
        </div>
        <p className="inf-card__reasoning">{influencer.reasoning}</p>
        <div className="inf-card__criteria">
          {influencer.criteria.map(c => (
            <span key={c} className="inf-card__criterion">
              <i className="fa-solid fa-check" />
              {c}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Candidates() {
  const { id } = useParams();
  const navigate = useNavigate();
  const campaign = campaigns.find(c => c.id === id);
  const [infList, setInfList] = useState(influencers.slice(0, 6));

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

  // ── Inject a CTA message into the chat when enough influencers are approved ──
  const shortlistCta = useMemo<Message | null>(() => {
    if (approved < 3) return null;
    return {
      id: `shortlist-cta-${approved}`,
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
              <h2 className="candidates-header__title ds-modal-title">
                {campaign?.name ?? 'Healthy Morning Project'}
              </h2>
            </div>
            <div className="candidates-header__right">
              <div className="candidates-header__stats">
                <span className="candidates-header__stat candidates-header__stat--approved">
                  <i className="fa-solid fa-check" /> <strong>{approved}</strong> Approved
                </span>
                <span className="candidates-header__stat candidates-header__stat--declined">
                  <i className="fa-solid fa-xmark" /> <strong>{declined}</strong> Declined
                </span>
              </div>
              <div className="candidates-header__controls">
                <button className="btn-secondary btn-secondary--sm">
                  <i className="fa-solid fa-arrow-up-wide-short" /> Sort
                </button>
                <button className="btn-secondary btn-secondary--sm">
                  <i className="fa-solid fa-sliders" /> Filter
                </button>
              </div>
            </div>
          </div>

          <div className="candidates-list">
            {infList.map(inf => (
              <InfluencerCard
                key={inf.id}
                influencer={inf}
                onApprove={handleApprove}
                onDecline={handleDecline}
              />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
