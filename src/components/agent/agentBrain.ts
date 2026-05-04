/**
 * agentBrain.ts
 * Simulated influencer-marketing AI response engine.
 * Returns realistic agent replies based on context + user input.
 */

import type { Message, DiscoveryItem } from './ChatMessage';

export type AgentContext =
  | 'candidates'
  | 'shortlist'
  | 'outreach'
  | 'followups'
  | 'replies'
  | 'sequences'
  | 'campaign-invites'
  | 'general';

export type AppAction =
  | { type: 'remove-influencer'; name: string }
  | { type: 'navigate'; path: string }
  | { type: 'approve-influencer'; name: string }
  | { type: 'generate-email'; name: string }
  | { type: 'start-vetting' }
  | { type: 'move-to-shortlist' };

export interface AgentResponse {
  message: Message;
  action?: AppAction;
}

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
  reply: (input: string) => AgentResponse;
}

function extractName(input: string): string {
  const match = input.match(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\b/);
  return match ? match[1] : 'the influencer';
}

const UNIVERSAL_PATTERNS: Pattern[] = [
  {
    test: /\bhello\b|hi\b|hey\b|good (morning|afternoon|evening)/i,
    reply: () => ({ message: agentMsg(pick([
      "Hey! I'm here and ready to help with your influencer campaign. What do you need?",
      "Hi! What would you like to work on today?",
    ])) }),
  },
  {
    test: /\bhow many\b.*\binfluencer/i,
    reply: () => ({ message: agentMsg("I sourced 20 candidates for this campaign — all US-based wellness & morning routine creators on Instagram, averaging 8.4% engagement. They're pre-ranked by audience match. Want me to filter by engagement rate, follower size, or a specific topic?") }),
  },
  {
    test: /\bengagement|eng rate/i,
    reply: () => ({ message: agentMsg("Engagement rate is one of the strongest quality signals. Our top shortlisted influencers average 4.8% — well above the 2–3% industry benchmark. Do you want me to re-sort by engagement rate?") }),
  },
  {
    test: /\baudience|demographic|age|female|male|gender/i,
    reply: () => ({ message: agentMsg("The target audience profile you set is: UK-based women, 25–35, interested in wellness and family. Current shortlisted candidates have a 78% match on that profile on average. Want me to tighten or loosen the demographic filter?") }),
  },
  {
    test: /\bbudget|cost|price|rate|fee|pay/i,
    reply: () => ({ message: agentMsg("Based on the shortlisted influencers' follower counts and engagement, estimated campaign cost is $4,200–$7,800. I can negotiate flat rates or performance-based deals — which do you prefer?") }),
  },
  {
    test: /\bcampaign\b.*\bstatus|how.*campaign|update/i,
    reply: () => ({ message: agentMsg("Here's the current campaign snapshot: 6 candidates in review, 0 outreach emails sent, 0 replies. The next recommended step is to finalize your shortlist and kick off outreach.") }),
  },
  {
    test: /\bthank|thanks|great|perfect|awesome|nice/i,
    reply: () => ({ message: agentMsg(pick([
      "Happy to help! Let me know what you'd like to tackle next.",
      "Of course! What's the next step?",
      "Great! We're making good progress on this campaign.",
    ])) }),
  },
  {
    test: /\bremove\b.*\bfrom\b|\bdelete\b.*from.*list/i,
    reply: (input) => {
      const name = extractName(input);
      return {
        message: agentMsg(`Got it, I've removed ${name} from the list.`),
        action: { type: 'remove-influencer', name },
      };
    },
  },
  {
    test: /\bgenerate.*email\b.*\b\w+\b|write.*email.*\b\w+\b/i,
    reply: (input) => {
      const name = extractName(input);
      return {
        message: agentMsg(`I've drafted a personalised email for ${name} based on their recent content. Check the editor on the right.`),
        action: { type: 'generate-email', name },
      };
    },
  },
  {
    test: /\bcheck.*instagram\b|look.*up.*instagram|instagram.*profile/i,
    reply: () => ({ message: agentMsg("I'm checking their Instagram profile now — I'll flag any key metrics or red flags worth your attention.") }),
  },
  {
    test: /\bmove.*shortlist|add.*shortlist/i,
    reply: () => ({
      message: agentMsg("Moving the approved influencers to the shortlist now!", { actionLabel: 'Move Approved to Shortlist' }),
      action: { type: 'move-to-shortlist' },
    }),
  },
  {
    test: /\bapprove\b.*\b\w+\b/i,
    reply: (input) => {
      const name = extractName(input);
      return {
        message: agentMsg(`I've marked ${name} as approved and added them to the list.`),
        action: { type: 'approve-influencer', name },
      };
    },
  },
  {
    test: /\bvett\b|run.*vetting|start.*vetting/i,
    reply: () => ({
      message: agentMsg("Starting vetting analysis now! I'll run all selected checks and report back with scores for each influencer."),
      action: { type: 'start-vetting' },
    }),
  },
];

const CANDIDATES_PATTERNS: Pattern[] = [
  {
    test: /\bshortlist|approve|move\b/i,
    reply: () => ({ message: agentMsg(
      "I've analyzed all 6 candidates on engagement rate, audience demographics, and brand safety. The top picks are Jenny Wilson, Sofia Martinez, and Emma Chen. Want me to move all approved influencers to shortlist now?",
      { actionLabel: 'Move Approved to Shortlist', type: 'text' }
    ) }),
  },
  {
    test: /\bbest|top|recommend/i,
    reply: () => ({ message: agentMsg(
      "Based on your brief, my top 3 picks are:\n• Jenny Wilson — 4.9% eng, 89% audience match\n• Sofia Martinez — 4.2% eng, 85% audience match\n• Emma Chen — 3.8% eng, 82% audience match\nShould I highlight them in the list?",
    ) }),
  },
  {
    test: /\bdecline|reject|remove/i,
    reply: () => ({ message: agentMsg("Got it. I'll note the declined ones and use that feedback to improve future discovery results. Do you want me to find replacements?") }),
  },
  {
    test: /\bmore|find more|load more/i,
    reply: () => ({ message: agentMsg("I can pull 20 more candidates from the discovery pool. They're ranked slightly lower but still meet your core criteria. Want me to load them?",
      { actionLabel: 'Load 20 More Candidates', type: 'text' }
    ) }),
  },
  {
    test: /\bscore|rank|rating/i,
    reply: () => ({ message: agentMsg("The Klear Score combines audience authenticity, engagement rate, content relevance, and brand safety. Scores above 75 are strong fits for your campaign. All 6 current candidates score above 70.") }),
  },
];

const OUTREACH_PATTERNS: Pattern[] = [
  {
    test: /\bsend|outreach|email\b/i,
    reply: () => ({ message: agentMsg(
      "All 8 drafts are loaded in the editor on the right. Each one is tailored to the influencer's recent content and your campaign angle. Want me to adjust the tone — more casual, more formal, or shorter overall?"
    ) }),
  },
  {
    test: /\bpreview|show|draft/i,
    reply: () => ({ message: agentMsg("The draft is in the editor. The subject line uses their first name and a hook tied to their last post. I'd recommend reviewing the opening line for each one before sending — that's where personalisation matters most.") }),
  },
  {
    test: /\bfollow.?up|remind/i,
    reply: () => ({ message: agentMsg(
      "Good timing to think about follow-ups. Influencers who don't reply within 3 days respond well to a shorter, more casual second message — less pitch, more genuine curiosity. Want me to rewrite the follow-up drafts with that in mind?"
    ) }),
  },
  {
    test: /\bsequence|series|multi.?step/i,
    reply: () => ({ message: agentMsg(
      "Multi-step sequences consistently outperform one-off emails. Your sequences are set up in the Sequences tab — want me to review the timing or rewrite any of the steps?"
    ) }),
  },
  {
    test: /\breply|response|heard back/i,
    reply: () => ({ message: agentMsg("No replies yet — that's normal at this stage. Emails were sent recently and first responses usually arrive within 24–72 hours. I'll flag the moment anyone replies so you can strike while interest is fresh.") }),
  },
];

const FOLLOWUPS_PATTERNS: Pattern[] = [
  {
    test: /\bsend|send all|follow.?up/i,
    reply: () => ({ message: agentMsg(
      "The follow-up drafts are ready in the editor. I'd suggest holding until Thursday morning — open rates for this audience tend to peak mid-week. Want me to adjust the message to feel less like a sales nudge and more like a genuine check-in?"
    ) }),
  },
  {
    test: /\bwait|pause|hold|delay/i,
    reply: () => ({ message: agentMsg("Understood. I'd recommend checking back in 48 hours — waiting too long after the initial outreach reduces response rates significantly. I'll remind you at the right time.") }),
  },
];

const REPLIES_PATTERNS: Pattern[] = [
  {
    test: /\breply|respond|write|answer/i,
    reply: () => ({ message: agentMsg(
      "Happy to help craft a reply. I'd lead with excitement about their content and the creative freedom they'd have — get them emotionally bought in before getting into rates and deliverables. Want me to draft something along those lines?"
    ) }),
  },
  {
    test: /\binvite|campaign invite|send invite/i,
    reply: () => ({ message: agentMsg(
      "The invite email and brief are ready to go. Before you send, it's worth adding a personal line to each invite that references something specific to their content — it makes a big difference in acceptance rates. Want me to personalise them?"
    ) }),
  },
];

const CONTEXT_PATTERNS: Record<AgentContext, Pattern[]> = {
  candidates:        CANDIDATES_PATTERNS,
  shortlist:         [],
  outreach:          OUTREACH_PATTERNS,
  followups:         FOLLOWUPS_PATTERNS,
  replies:           REPLIES_PATTERNS,
  sequences:         [],
  'campaign-invites':[],
  general:           [],
};

// ── Context-specific initial messages ────────────────────────────────────────

export const CONTEXT_INITIAL_MESSAGES: Record<AgentContext, Message[]> = {
  shortlist: [
    {
      id: 'ctx-sl1',
      role: 'agent',
      type: 'vetting-cta',
      content: "Would you like me to run a vetting analysis on your shortlisted influencers? Choose which parameters matter most when deciding if an influencer is right for your campaign.",
      vettingItems: [],  // VettingCard uses its own built-in defaults
    } as Message,
  ],
  candidates: [
    {
      id: 'ctx-c1',
      role: 'agent',
      type: 'discovery-summary',
      content: 'Discovery complete! I found 20 influencers matching your brief — here\'s what they all have in common:',
      actionComplete: 'Influencers Found',
      discoveryItems: [
        { flag: '🇺🇸', text: 'Primarily US-based creators' },
        { icon: 'fab fa-instagram', text: 'Active on Instagram — several also on TikTok & YouTube' },
        { icon: 'fas fa-leaf', text: 'Post about wellness, morning routines & healthy eating' },
        { icon: 'fas fa-bolt', text: 'Average engagement rate of 8.4% — 3× the industry benchmark' },
        { icon: 'fas fa-shield-alt', text: '3 Klear Verified accounts in the mix' },
      ] as DiscoveryItem[],
    } as Message,
  ],
  outreach: [
    agentMsg(
      "I've drafted personalised outreach emails for all 8 shortlisted influencers. Each one is tailored to their content style and recent posts. Review them in the editor on the right — I'd especially check the opening line on each one before hitting send.",
      { id: 'ctx-o1', actionComplete: 'Drafts Ready' }
    ),
  ],
  followups: [
    agentMsg(
      "2 influencers haven't replied to your initial outreach in 3 days. At this stage, a shorter and more casual follow-up tends to work better — less pitch, more genuine curiosity. Want me to rewrite those two drafts?",
      { id: 'ctx-f1' }
    ),
  ],
  replies: [
    agentMsg(
      "You have 2 new replies! Jenny Wilson sounds excited and asked about compensation. I'd suggest leading with creative freedom and campaign timing before discussing rates — it anchors the conversation in excitement rather than negotiation.",
      { id: 'ctx-r1', actionComplete: '2 New Replies' }
    ),
  ],
  sequences: [
    agentMsg(
      "Your 5-step sequence looks solid. Based on similar campaigns, the 3-day gap on step 2 is well-timed. One suggestion: the body of step 3 reads a bit formal — a more personal tone at that stage tends to improve response rates. Let me know if you'd like me to rewrite it.",
      { id: 'ctx-s1' }
    ),
  ],
  'campaign-invites': [
    agentMsg(
      "3 influencers are confirmed and ready for official campaign invites. The brief and contract are attached automatically once you send. Worth adding a personal line to each invite — acceptance rates go up noticeably when it feels handcrafted rather than templated.",
      { id: 'ctx-ci1', actionComplete: 'Ready to Invite' }
    ),
  ],
  general: [
    agentMsg(
      "You're 15% of the way to your goal of recruiting 20 influencers. Outreach is live and 2 replies are already in. I'll flag anything that needs your attention as it comes in.",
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

export function getAgentResponse(input: string, context: AgentContext): AgentResponse {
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
  return { message: agentMsg(pick(FALLBACK_RESPONSES)) };
}
