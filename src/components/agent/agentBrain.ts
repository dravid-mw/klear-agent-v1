/**
 * agentBrain.ts
 * Simulated influencer-marketing AI response engine.
 * Returns realistic agent replies based on context + user input.
 */

import type { Message } from './ChatMessage';

export type AgentContext =
  | 'candidates'
  | 'outreach'
  | 'followups'
  | 'replies'
  | 'sequences'
  | 'campaign-invites'
  | 'general';

// ── Helpers ──────────────────────────────────────────────────────────────────

let _msgId = 1000;
function nextId() { return `brain-${_msgId++}`; }

function agentMsg(content: string, extras: Partial<Message> = {}): Message {
  return { id: nextId(), role: 'agent', type: 'text', content, ...extras };
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ── Pattern library ───────────────────────────────────────────────────────────

interface Pattern {
  test: RegExp;
  reply: (input: string) => Message;
}

const UNIVERSAL_PATTERNS: Pattern[] = [
  {
    test: /\bhello\b|hi\b|hey\b|good (morning|afternoon|evening)/i,
    reply: () => agentMsg(pick([
      "Hey! I'm here and ready to help with your influencer campaign. What do you need?",
      "Hi! What would you like to work on today?",
    ])),
  },
  {
    test: /\bhow many\b.*\binfluencer/i,
    reply: () => agentMsg("We currently have 65 candidates in the discovery pool. 6 are in review, and I've pre-ranked them by audience match. Would you like me to filter by a specific metric?"),
  },
  {
    test: /\bengagement|eng rate/i,
    reply: () => agentMsg("Engagement rate is one of the strongest quality signals. Our top shortlisted influencers average 4.8% — well above the 2–3% industry benchmark. Do you want me to re-sort by engagement rate?"),
  },
  {
    test: /\baudience|demographic|age|female|male|gender/i,
    reply: () => agentMsg("The target audience profile you set is: UK-based women, 25–35, interested in wellness and family. Current shortlisted candidates have a 78% match on that profile on average. Want me to tighten or loosen the demographic filter?"),
  },
  {
    test: /\bbudget|cost|price|rate|fee|pay/i,
    reply: () => agentMsg("Based on the shortlisted influencers' follower counts and engagement, estimated campaign cost is $4,200–$7,800. I can negotiate flat rates or performance-based deals — which do you prefer?"),
  },
  {
    test: /\bcampaign\b.*\bstatus|how.*campaign|update/i,
    reply: () => agentMsg("Here's the current campaign snapshot: 6 candidates in review, 0 outreach emails sent, 0 replies. The next recommended step is to finalize your shortlist and kick off outreach."),
  },
  {
    test: /\bthank|thanks|great|perfect|awesome|nice/i,
    reply: () => agentMsg(pick([
      "Happy to help! Let me know what you'd like to tackle next.",
      "Of course! What's the next step?",
      "Great! We're making good progress on this campaign.",
    ])),
  },
];

const CANDIDATES_PATTERNS: Pattern[] = [
  {
    test: /\bshortlist|approve|move\b/i,
    reply: () => agentMsg(
      "I've analyzed all 6 candidates on engagement rate, audience demographics, and brand safety. The top picks are Jenny Wilson, Sofia Martinez, and Emma Chen. Want me to move all approved influencers to shortlist now?",
      { actionLabel: 'Move Approved to Shortlist', type: 'text' }
    ),
  },
  {
    test: /\bbest|top|recommend/i,
    reply: () => agentMsg(
      "Based on your brief, my top 3 picks are:\n• Jenny Wilson — 4.9% eng, 89% audience match\n• Sofia Martinez — 4.2% eng, 85% audience match\n• Emma Chen — 3.8% eng, 82% audience match\nShould I highlight them in the list?",
    ),
  },
  {
    test: /\bdecline|reject|remove/i,
    reply: () => agentMsg("Got it. I'll note the declined ones and use that feedback to improve future discovery results. Do you want me to find replacements?"),
  },
  {
    test: /\bmore|find more|load more/i,
    reply: () => agentMsg("I can pull 20 more candidates from the discovery pool. They're ranked slightly lower but still meet your core criteria. Want me to load them?",
      { actionLabel: 'Load 20 More Candidates', type: 'text' }
    ),
  },
  {
    test: /\bscore|rank|rating/i,
    reply: () => agentMsg("The Klear Score combines audience authenticity, engagement rate, content relevance, and brand safety. Scores above 75 are strong fits for your campaign. All 6 current candidates score above 70."),
  },
];

const OUTREACH_PATTERNS: Pattern[] = [
  {
    test: /\bsend|outreach|email\b/i,
    reply: () => agentMsg(
      "I've drafted personalized emails for all 8 shortlisted influencers. Each email references their recent content and ties it to your campaign message. Shall I send them all now?",
      { actionLabel: 'Send All 8 Emails', type: 'text' }
    ),
  },
  {
    test: /\bpreview|show|draft/i,
    reply: () => agentMsg("The draft is loaded in the editor on the right. The subject line is personalized per influencer and includes their first name + a hook tied to their last post. Feel free to edit before sending."),
  },
  {
    test: /\bfollow.?up|remind/i,
    reply: () => agentMsg(
      "I can schedule automated follow-ups for any influencer who hasn't replied within 3 days. It's a friendly nudge with a slightly different angle. Want me to enable that?",
      { actionLabel: 'Enable Auto Follow-Ups', type: 'text' }
    ),
  },
  {
    test: /\bsequence|series|multi.?step/i,
    reply: () => agentMsg(
      "A 3-step sequence works great here: intro email → value hook follow-up → final nudge with your offer. I can build that out now.",
      { actionLabel: 'Build Email Sequence', type: 'text' }
    ),
  },
  {
    test: /\breply|response|heard back/i,
    reply: () => agentMsg("No replies yet — emails were sent recently. Typically you see first responses within 24–72 hours. I'll notify you the moment someone responds."),
  },
];

const FOLLOWUPS_PATTERNS: Pattern[] = [
  {
    test: /\bsend|send all|follow.?up/i,
    reply: () => agentMsg(
      "I've drafted follow-up emails for the 2 influencers who haven't replied. Each one uses a different angle than the original outreach. Ready to send?",
      { actionLabel: 'Send Follow-Ups', type: 'text' }
    ),
  },
  {
    test: /\bwait|pause|hold|delay/i,
    reply: () => agentMsg("Understood — I'll wait another 2 days before triggering follow-ups. I'll remind you on Thursday."),
  },
];

const REPLIES_PATTERNS: Pattern[] = [
  {
    test: /\breply|respond|write|answer/i,
    reply: () => agentMsg("I can draft a reply that confirms interest, shares the campaign brief, and asks for their rate card. Want me to draft it now?",
      { actionLabel: 'Draft Reply', type: 'text' }
    ),
  },
  {
    test: /\binvite|campaign invite|send invite/i,
    reply: () => agentMsg(
      "Ready to send the official campaign invite to everyone who's replied positively? I'll include contract details and brief PDF.",
      { actionLabel: 'Send Campaign Invites', type: 'text' }
    ),
  },
];

const CONTEXT_PATTERNS: Record<AgentContext, Pattern[]> = {
  candidates:        CANDIDATES_PATTERNS,
  outreach:          OUTREACH_PATTERNS,
  followups:         FOLLOWUPS_PATTERNS,
  replies:           REPLIES_PATTERNS,
  sequences:         [],
  'campaign-invites':[],
  general:           [],
};

// ── Context-specific initial messages ────────────────────────────────────────

export const CONTEXT_INITIAL_MESSAGES: Record<AgentContext, Message[]> = {
  candidates: [
    agentMsg(
      "I ran your discovery brief and found 65 matching influencers. I've pre-ranked them by audience fit and engagement. Approve the ones you like — I recommend at least 5 before moving to shortlist.",
      { id: 'ctx-c1', actionComplete: 'Influencers Found' }
    ),
  ],
  outreach: [
    agentMsg(
      "Your shortlist is ready! I've drafted personalized outreach emails for all 8 influencers. Each email is tailored to their content style. Want to review before sending, or send them all now?",
      { id: 'ctx-o1', actionComplete: 'Drafts Ready', actionLabel: 'Send All 8 Emails' }
    ),
  ],
  followups: [
    agentMsg(
      "2 influencers haven't replied to your initial outreach. I recommend sending a follow-up today — open rates are highest Tuesday–Thursday mornings.",
      { id: 'ctx-f1', actionLabel: 'Send Follow-Ups' }
    ),
  ],
  replies: [
    agentMsg(
      "You have 2 new replies! Jenny Wilson expressed interest and asked about the campaign details. Want me to draft a response with the brief attached?",
      { id: 'ctx-r1', actionLabel: 'Draft Replies', actionComplete: '2 New Replies' }
    ),
  ],
  sequences: [
    agentMsg(
      "Sequences automate your multi-touch outreach. I can set up a 3-step sequence: initial pitch → follow-up → final offer. This typically increases response rates by 35%.",
      { id: 'ctx-s1', actionLabel: 'Create Sequence' }
    ),
  ],
  'campaign-invites': [
    agentMsg(
      "Time to send official campaign invites to your confirmed influencers. I'll include the brief, deliverables, timeline, and payment terms. Ready?",
      { id: 'ctx-ci1', actionLabel: 'Send Invites' }
    ),
  ],
  general: [
    agentMsg(
      "Great, it looks like we are 15% completed with your campaign goal of recruiting 20 influencers to the campaign.\n\nI'll notify you once new influencers reply to your outreach email!",
      { id: 'ctx-g1' }
    ),
  ],
};

// ── Main response function ────────────────────────────────────────────────────

const FALLBACK_RESPONSES = [
  "Let me look into that. Based on your campaign data, I'd suggest focusing on the highest-engagement influencers first — they tend to drive the best ROI.",
  "Great question! For influencer marketing at this stage, the key is to keep the outreach personal and specific to each creator's content style.",
  "I can help with that. Want me to pull up the relevant data or take a specific action?",
  "Based on similar campaigns in our system, this approach works well. I'd also recommend A/B testing your email subject lines.",
  "That's a solid strategy. I'll keep an eye on the metrics and flag anything worth your attention.",
  "On it! I'll surface the most relevant influencers for that criteria. Give me a moment.",
  "Good point — audience authenticity is critical here. All shortlisted influencers have been screened for fake followers.",
];

export function getAgentResponse(input: string, context: AgentContext): Message {
  const lower = input.toLowerCase();

  // Check context-specific patterns first
  for (const pattern of CONTEXT_PATTERNS[context] ?? []) {
    if (pattern.test.test(lower)) {
      return pattern.reply(input);
    }
  }

  // Check universal patterns
  for (const pattern of UNIVERSAL_PATTERNS) {
    if (pattern.test.test(lower)) {
      return pattern.reply(input);
    }
  }

  // Fallback
  return agentMsg(pick(FALLBACK_RESPONSES));
}
