import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { Influencer } from '../../data/mockData';
import './InfluencerProfilePanel.css';

interface InfluencerProfilePanelProps {
  influencer: Influencer | null;
  onClose: () => void;
  onApprove?: (id: string) => void;
  onDecline?: (id: string) => void;
}

const PLATFORM_ICON: Record<string, string> = {
  instagram: 'fab fa-instagram',
  tiktok:    'fab fa-tiktok',
  youtube:   'fab fa-youtube',
  x:         'fab fa-x-twitter',
  twitter:   'fab fa-x-twitter',
  facebook:  'fab fa-facebook-f',
};

const PLATFORM_COLOR: Record<string, string> = {
  instagram: '#f087b1',
  tiktok:    '#ff0078',
  youtube:   '#e62117',
  x:         '#000000',
  twitter:   '#000000',
  facebook:  '#3b5999',
};

export function InfluencerProfilePanel({
  influencer,
  onClose,
  onApprove,
  onDecline,
}: InfluencerProfilePanelProps) {
  const isOpen = influencer !== null;

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const panel = (
    <>
      {isOpen && <div className="pp-backdrop" onClick={onClose} />}
      <div className={`pp${isOpen ? ' pp--open' : ''}`} role="dialog" aria-modal="true">
        {influencer && (
          <div className="pp__scroll">

            {/* ─── HEADER ─── */}
            <div className="pp__header">
              {/* Close */}
              <button className="pp__close" onClick={onClose} aria-label="Close">
                <i className="fas fa-times" />
              </button>

              {/* Avatar + meta */}
              <div className="pp__top-row">
                <div className="pp__avatar-wrap">
                  <img src={influencer.avatar} alt={influencer.name} className="pp__avatar" />
                </div>
                <div className="pp__meta">
                  <div className="pp__name">{influencer.name}</div>

                  {/* Platform icons */}
                  <div className="pp__platforms">
                    {influencer.platforms.map(p => {
                      const cls = PLATFORM_ICON[p];
                      if (!cls) return null;
                      return (
                        <span key={p} className="pp__plat-wrap">
                          <i className={cls} style={{ color: PLATFORM_COLOR[p] }} />
                        </span>
                      );
                    })}
                  </div>

                  {/* Location */}
                  {influencer.location && (
                    <div className="pp__location">
                      <i className="fas fa-location-dot" />
                      {influencer.location}
                    </div>
                  )}

                  {/* Score tags */}
                  <div className="pp__tags">
                    <span className="pp__tag pp__tag--orange">
                      <i className="fas fa-heart" />{influencer.category}
                    </span>
                    <span className="pp__tag pp__tag--red">
                      <i className="fas fa-heart" />{influencer.score}
                    </span>
                    <span className="pp__tag pp__tag--blue">
                      <i className="fas fa-heart" />{influencer.audienceMatch}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pp__btn-row">
                <div className="pp__btn-primary-group">
                  <button
                    className="pp__btn pp__btn--approve"
                    onClick={() => onApprove?.(influencer.id)}
                  >
                    <i className="fas fa-check" /> Approve
                  </button>
                  <button
                    className="pp__btn pp__btn--decline"
                    onClick={() => onDecline?.(influencer.id)}
                  >
                    <i className="fas fa-times" /> Decline
                  </button>
                </div>
                <div className="pp__btn-secondary-group">
                  <button className="pp__btn pp__btn--outline">
                    <i className="fas fa-arrow-up-right-from-square" />
                    View Full Profile
                  </button>
                  <button className="pp__btn pp__btn--icon" aria-label="More">
                    <i className="fas fa-ellipsis-vertical" />
                  </button>
                </div>
              </div>
            </div>

            {/* ─── PROFILE SNAPSHOT ─── */}
            <div className="pp__section">
              <div className="pp__section-label">Profile Snapshot</div>
              <div className="pp__card pp__card--snapshot">
                {/* Title row */}
                <div className="pp__snap-title-row">
                  <i className="fas fa-sparkles pp__snap-icon" />
                  <span className="pp__snap-tab">Summary</span>
                  <span className="pp__snap-divider" />
                  <span className="pp__snap-suitable">Suitable</span>
                </div>

                {/* Reasoning */}
                <p className="pp__snap-text">{influencer.reasoning}</p>

                {/* Chips */}
                <div className="pp__chips">
                  {influencer.criteria.map(c => (
                    <span key={c} className="pp__chip">
                      <i className="fas fa-check pp__chip-icon" />{c}
                    </span>
                  ))}
                  <span className="pp__chip">
                    <i className="fas fa-ban pp__chip-icon" />Limited Geographical Relevance
                  </span>
                </div>
              </div>
            </div>

            {/* ─── KPI STATS (2×2 grid) ─── */}
            <div className="pp__section pp__section--kpis">
              <div className="pp__kpi-grid">

                {/* Influence Score */}
                <div className="pp__kpi-card">
                  <div className="pp__kpi-top">
                    <div className="pp__kpi-val">{influencer.influenceScore ?? influencer.score}</div>
                    <div className="pp__kpi-lbl">Influence Score</div>
                    <div className="pp__kpi-plats">
                      {influencer.platforms.slice(0, 3).map(p => {
                        const cls = PLATFORM_ICON[p];
                        if (!cls) return null;
                        return (
                          <span key={p} className="pp__kpi-plat-bubble">
                            <i className={cls} style={{ color: PLATFORM_COLOR[p] }} />
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  <div className="pp__kpi-bar">
                    <div className="pp__kpi-fill pp__kpi-fill--teal"
                      style={{ width: `${Math.min(influencer.influenceScore ?? influencer.score, 100)}%` }} />
                  </div>
                </div>

                {/* Eng / Post */}
                <div className="pp__kpi-card">
                  <div className="pp__kpi-top">
                    <div className="pp__kpi-val">{influencer.engPerPost ?? `${influencer.engagementRate}%`}</div>
                    <div className="pp__kpi-lbl">
                      Eng. / Post&nbsp;<i className="fas fa-circle-question pp__kpi-info" />
                    </div>
                  </div>
                  <div className="pp__kpi-bar">
                    <div className="pp__kpi-fill pp__kpi-fill--green" style={{ width: '85%' }} />
                  </div>
                </div>

                {/* True Reach */}
                <div className="pp__kpi-card">
                  <div className="pp__kpi-top">
                    <div className="pp__kpi-val">{influencer.trueReach ?? influencer.followers}</div>
                    <div className="pp__kpi-lbl">
                      True Reach&nbsp;<i className="fas fa-circle-question pp__kpi-info" />
                    </div>
                  </div>
                  <div className="pp__kpi-bar">
                    <div className="pp__kpi-fill pp__kpi-fill--orange" style={{ width: '45%' }} />
                  </div>
                </div>

                {/* Total Followers */}
                <div className="pp__kpi-card">
                  <div className="pp__kpi-top">
                    <div className="pp__kpi-val">{influencer.followers}</div>
                    <div className="pp__kpi-lbl">Total Followers</div>
                  </div>
                  <div className="pp__kpi-bar">
                    <div className="pp__kpi-fill pp__kpi-fill--rainbow" style={{ width: '88%' }} />
                  </div>
                </div>

              </div>
            </div>

            {/* ─── INSIGHTS ─── */}
            <div className="pp__section">
              <div className="pp__section-label">Insights</div>
              <div className="pp__card pp__card--insights">
                <div className="pp__insights-grid">

                  <div className="pp__ins-cell">
                    <span className="pp__ins-bubble"><i className="fas fa-bullseye" /></span>
                    <div className="pp__ins-text">
                      <div className="pp__ins-lbl">Main Topics</div>
                      <div className="pp__ins-val">{influencer.mainTopics?.join(', ') ?? influencer.category}</div>
                    </div>
                  </div>

                  <div className="pp__ins-cell">
                    <span className="pp__ins-bubble"><i className="fas fa-shield" /></span>
                    <div className="pp__ins-text">
                      <div className="pp__ins-lbl">Brand Safety</div>
                      <div className="pp__ins-val">{influencer.brandSafety === 'pass' ? 'Safe' : 'Flagged'}</div>
                    </div>
                  </div>

                  <div className="pp__ins-cell">
                    <span className="pp__ins-bubble"><i className="fas fa-venus-mars" /></span>
                    <div className="pp__ins-text">
                      <div className="pp__ins-lbl">Audience Age Group</div>
                      <div className="pp__ins-val">{influencer.audienceAgeGroup ?? '25–34'}</div>
                    </div>
                  </div>

                  <div className="pp__ins-cell">
                    <span className="pp__ins-bubble"><i className="fas fa-users" /></span>
                    <div className="pp__ins-text">
                      <div className="pp__ins-lbl">Audience Authenticity</div>
                      <div className="pp__ins-val">{influencer.audienceAuthenticityLabel ?? `${influencer.authenticityScore}%`}</div>
                    </div>
                  </div>

                  <div className="pp__ins-cell">
                    <span className="pp__ins-bubble pp__ins-bubble--flag">🇺🇸</span>
                    <div className="pp__ins-text">
                      <div className="pp__ins-lbl">Audience Location</div>
                      <div className="pp__ins-val">{influencer.audienceLocation}</div>
                    </div>
                  </div>

                  <div className="pp__ins-cell">
                    <span className="pp__ins-bubble"><i className="fas fa-money-bill-wave" /></span>
                    <div className="pp__ins-text">
                      <div className="pp__ins-lbl">Est. Instagram Price</div>
                      <div className="pp__ins-val">{influencer.estimatedPrice ?? 'N/A'}</div>
                    </div>
                  </div>

                  <div className="pp__ins-cell">
                    <span className="pp__ins-bubble pp__ins-bubble--yt">
                      <i className="fab fa-youtube" style={{ color: '#e62117' }} />
                    </span>
                    <div className="pp__ins-text">
                      <div className="pp__ins-lbl">Portfolio</div>
                      <div className="pp__ins-val">{influencer.portfolio?.join(', ') ?? 'View'}</div>
                    </div>
                  </div>

                  <div className="pp__ins-cell">
                    <span className="pp__ins-bubble"><i className="fas fa-ad" /></span>
                    <div className="pp__ins-text">
                      <div className="pp__ins-lbl">Sponsored Content</div>
                      <div className="pp__ins-val">{influencer.sponsoredContentRating ?? 'Average'}</div>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* ─── TOP CONTENT ─── */}
            {influencer.topContent && influencer.topContent.length > 0 && (
              <div className="pp__section pp__section--last">
                <div className="pp__section-label">Top Content</div>
                <div className="pp__content-grid">
                  {influencer.topContent.slice(0, 6).map((item, idx) => {
                    const cls = PLATFORM_ICON[item.platform];
                    const col = PLATFORM_COLOR[item.platform];
                    return (
                      <div key={idx} className="pp__thumb">
                        <img src={item.thumb} alt="" loading="lazy" />
                        {cls && (
                          <span className="pp__thumb-platform" style={{ background: col }}>
                            <i className={cls} />
                          </span>
                        )}
                        <div className="pp__thumb-overlay">
                          <div className="pp__thumb-stats">
                            <span><i className="fas fa-heart" /> {item.likes}</span>
                            <span><i className="fas fa-comment" /> {item.comments}</span>
                          </div>
                          <div className="pp__thumb-date">{item.date}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </>
  );

  return createPortal(panel, document.body);
}
