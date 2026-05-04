import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { ChatPanel } from '../components/agent/ChatPanel';
import { CreditBadge } from '../components/ui/CreditBadge';
import { campaigns } from '../data/mockData';
import { useChatContext, type AutomationStage } from '../components/agent/ChatContext';
import { useCredits } from '../context/CreditsContext';
import './AgentSettings.css';

const AUTOMATION_STAGES: AutomationStage[] = ['Discover', 'Vet', 'Outreach', 'Negotiate', 'Invite'];

type AutomationMode = 'off' | 'needs_approval' | 'autopilot';

const AUTOMATION_DESCRIPTIONS: Record<AutomationStage, Record<AutomationMode, string>> = {
  Discover: {
    off:            'Agent only finds influencer candidates for you — you review and approve each one manually.',
    needs_approval: 'Agent suggests influencers to add to your list, but waits for your sign-off before moving them forward.',
    autopilot:      'Agent automatically discovers and shortlists influencers it thinks best match your campaign criteria.',
  },
  Vet: {
    off:            'Agent surfaces influencer profiles for you to review — you decide manually who passes vetting.',
    needs_approval: 'Agent evaluates influencers and flags its recommendations, but waits for your approval before marking them as vetted.',
    autopilot:      'Agent automatically vets influencers against your guidelines and sorts the list by best fit.',
  },
  Outreach: {
    off:            'Agent drafts outreach emails for your review — you send each one manually.',
    needs_approval: 'Agent prepares and queues outreach emails, but holds them until you review and confirm.',
    autopilot:      'Agent sends outreach emails automatically to vetted influencers on your behalf.',
  },
  Negotiate: {
    off:            'Agent provides negotiation context and suggested responses — you handle all rate and deal discussions directly.',
    needs_approval: 'Agent drafts negotiation replies and proposed terms, but waits for your approval before sending.',
    autopilot:      'Agent negotiates rates and terms autonomously, staying within the guardrails you set.',
  },
  Invite: {
    off:            'Agent identifies influencers ready to invite — you send each campaign invite manually.',
    needs_approval: 'Agent prepares campaign invites and queues them for your review before sending.',
    autopilot:      'Agent automatically sends campaign invites to influencers who meet your criteria.',
  },
};

/** Credit cost (per action) when a stage is set to Autopilot */
const AUTOPILOT_CREDITS: Record<AutomationStage, { cost: number; per: string }> = {
  Discover:  { cost: 1, per: '/ match'      },
  Vet:       { cost: 2, per: '/ influencer' },
  Outreach:  { cost: 1, per: '/ email'      },
  Negotiate: { cost: 3, per: '/ deal'       },
  Invite:    { cost: 2, per: '/ invite'     },
};

export function AgentSettings() {
  const { id } = useParams();
  const campaign = campaigns.find(c => c.id === id);

  // Guidelines state
  const [brandVoice, setBrandVoice] = useState('Warm, family-friendly, and authentic. Avoid slang or overly promotional language.');
  const [safetyKeywords, setSafetyKeywords] = useState('violence, alcohol, gambling, political');
  const [restrictedTopics, setRestrictedTopics] = useState('competitor brands, dietary claims, medical advice');

  // Tools state
  const [emailEnrichment, setEmailEnrichment] = useState(true);
  const [socialScan, setSocialScan] = useState(true);

  // Limits state
  const [maxOutreach, setMaxOutreach] = useState(20);
  const [minFollowUpDays, setMinFollowUpDays] = useState(3);
  const { automationSettings, updateAutomationSetting } = useChatContext();
  const { deductCredits } = useCredits();

  const [rateLimits, setRateLimits] = useState({
    nano:  { min: 100,   max: 500   },
    micro: { min: 500,   max: 2000  },
    macro: { min: 2000,  max: 10000 },
    mega:  { min: 10000, max: 50000 },
  });

  const updateRate = (tier: keyof typeof rateLimits, field: 'min' | 'max', val: number) => {
    setRateLimits(prev => ({ ...prev, [tier]: { ...prev[tier], [field]: val } }));
  };

  return (
    <div className="app-shell">
      <Sidebar mode="campaign" campaignName={campaign?.name} />
      <div className="split-view">
        <ChatPanel context="general" />
        <main className="split-view__main settings-main">
          <div className="settings-header">
            <div className="settings-header__text">
              <h1 className="settings-header__title">Agent Settings</h1>
              <p className="settings-header__sub">Configure how the agent behaves for this campaign.</p>
            </div>
            <button className="btn-primary">Save Settings</button>
          </div>

          <div className="settings-body">

            {/* ── Section 1: Guidelines ── */}
            <section className="settings-section">
              <h2 className="settings-section__title">Guidelines</h2>
              <p className="settings-section__desc">Define the agent's communication style and content restrictions.</p>

              <div className="settings-field">
                <label className="settings-field__label">Brand Voice</label>
                <textarea
                  className="settings-field__textarea"
                  value={brandVoice}
                  onChange={e => setBrandVoice(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="settings-field">
                <label className="settings-field__label">
                  Safety Keywords{' '}
                  <span className="settings-field__hint">(comma-separated — will flag influencers who use these)</span>
                </label>
                <input className="ds-input" value={safetyKeywords} onChange={e => setSafetyKeywords(e.target.value)} />
              </div>

              <div className="settings-field">
                <label className="settings-field__label">
                  Restricted Topics{' '}
                  <span className="settings-field__hint">(comma-separated)</span>
                </label>
                <input className="ds-input" value={restrictedTopics} onChange={e => setRestrictedTopics(e.target.value)} />
              </div>
            </section>

            <div className="settings-divider" />

            {/* ── Section 2: Tools ── */}
            <section className="settings-section">
              <h2 className="settings-section__title">Tools</h2>
              <p className="settings-section__desc">Enable or disable capabilities the agent can use.</p>

              <div className="settings-tool-row">
                <div className="settings-tool-row__info">
                  <span className="settings-tool-row__name">Email Enrichment</span>
                  <span className="settings-tool-row__desc">Agent searches for missing influencer email addresses.</span>
                </div>
                <button
                  className={`settings-toggle ${emailEnrichment ? 'settings-toggle--on' : ''}`}
                  onClick={() => setEmailEnrichment(v => !v)}
                  aria-label="Toggle email enrichment"
                >
                  <span className="settings-toggle__knob" />
                </button>
              </div>

              <div className="settings-tool-row">
                <div className="settings-tool-row__info">
                  <span className="settings-tool-row__name">Social Content Scan</span>
                  <span className="settings-tool-row__desc">Scans recent posts for brand safety and sentiment analysis.</span>
                </div>
                <button
                  className={`settings-toggle ${socialScan ? 'settings-toggle--on' : ''}`}
                  onClick={() => setSocialScan(v => !v)}
                  aria-label="Toggle social scan"
                >
                  <span className="settings-toggle__knob" />
                </button>
              </div>

              <div className="settings-tool-row">
                <div className="settings-tool-row__info">
                  <span className="settings-tool-row__name">Gmail Integration</span>
                  <span className="settings-tool-row__desc">Send outreach emails directly from your Gmail account.</span>
                </div>
                <button className="btn-secondary btn-secondary--sm settings-connect-btn">
                  <i className="fab fa-google" /> Connect Gmail
                </button>
              </div>

              <div className="settings-tool-row">
                <div className="settings-tool-row__info">
                  <span className="settings-tool-row__name">Slack</span>
                  <span className="settings-tool-row__desc">Get agent updates and approval requests directly in your Slack workspace.</span>
                </div>
                <button className="btn-secondary btn-secondary--sm settings-connect-btn">
                  <i className="fab fa-slack" /> Connect Slack
                </button>
              </div>

              <div className="settings-tool-row">
                <div className="settings-tool-row__info">
                  <span className="settings-tool-row__name">WhatsApp Business</span>
                  <span className="settings-tool-row__desc">Receive campaign summaries and approve agent actions via WhatsApp.</span>
                </div>
                <button className="btn-secondary btn-secondary--sm settings-connect-btn settings-connect-btn--whatsapp">
                  <i className="fab fa-whatsapp" /> Connect WhatsApp
                </button>
              </div>
            </section>

            <div className="settings-divider" />

            {/* ── Section 3: Limits ── */}
            <section className="settings-section">
              <h2 className="settings-section__title">Limits</h2>
              <p className="settings-section__desc">Set guardrails to control the agent's pace and spend.</p>

              <div className="settings-limits-row">
                <div className="settings-field settings-field--inline">
                  <label className="settings-field__label">Max outreach emails / day</label>
                  <input
                    type="number" min={1} max={200}
                    className="ds-input settings-num-input"
                    value={maxOutreach}
                    onChange={e => setMaxOutreach(Number(e.target.value))}
                  />
                </div>
                <div className="settings-field settings-field--inline">
                  <label className="settings-field__label">Min days between follow-ups</label>
                  <input
                    type="number" min={1} max={30}
                    className="ds-input settings-num-input"
                    value={minFollowUpDays}
                    onChange={e => setMinFollowUpDays(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="settings-field">
                <label className="settings-field__label">Rate Guardrails ($ per post)</label>
                <div className="settings-rate-table">
                  <div className="settings-rate-header">
                    <span>Tier</span><span>Min ($)</span><span>Max ($)</span>
                  </div>
                  {(['nano', 'micro', 'macro', 'mega'] as const).map(tier => (
                    <div key={tier} className="settings-rate-row">
                      <span className="settings-rate-row__tier">{tier.charAt(0).toUpperCase() + tier.slice(1)}</span>
                      <input
                        type="number" min={0}
                        className="ds-input settings-num-input"
                        value={rateLimits[tier].min}
                        onChange={e => updateRate(tier, 'min', Number(e.target.value))}
                      />
                      <input
                        type="number" min={0}
                        className="ds-input settings-num-input"
                        value={rateLimits[tier].max}
                        onChange={e => updateRate(tier, 'max', Number(e.target.value))}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <div className="settings-divider" />

            {/* ── Section 4: Automation Settings ── */}
            <section className="settings-section">
              <h2 className="settings-section__title">Automation Settings</h2>
              <p className="settings-section__desc">Control how autonomously the agent operates at each stage.</p>

              <div className="autopilot-list">
                {AUTOMATION_STAGES.map(stage => {
                  const setting = automationSettings[stage];
                  return (
                    <div key={stage} className="autopilot-row">
                      <div className="autopilot-row__info">
                        <span className="autopilot-row__label">{stage}</span>
                        <span className="autopilot-row__desc">
                          {AUTOMATION_DESCRIPTIONS[stage][setting as AutomationMode]}
                        </span>
                      </div>
                      <div className="autopilot-toggle-group">
                        {(['off', 'needs_approval', 'autopilot'] as const).map(mode => (
                          <button
                            key={mode}
                            className={`autopilot-toggle-btn${
                              setting === mode
                                ? mode === 'off'
                                  ? ' autopilot-toggle-btn--off'
                                  : mode === 'needs_approval'
                                    ? ' autopilot-toggle-btn--needs'
                                    : ' autopilot-toggle-btn--active'
                                : ''
                            }`}
                            onClick={() => {
                              updateAutomationSetting(stage, mode);
                              if (mode === 'autopilot') deductCredits(AUTOPILOT_CREDITS[stage].cost);
                            }}
                          >
                            {mode === 'off' ? 'Off' : mode === 'needs_approval' ? 'Needs Approval' : (
                              <>
                                Autopilot
                                <CreditBadge
                                  cost={AUTOPILOT_CREDITS[stage].cost}
                                  per={AUTOPILOT_CREDITS[stage].per}
                                  className={setting === mode ? 'autopilot-credit-badge--active' : 'autopilot-credit-badge'}
                                />
                              </>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>


          </div>
        </main>
      </div>
    </div>
  );
}
