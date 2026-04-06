export type CampaignStatus = 'setup' | 'discovery' | 'outreach' | 'recruiting';

export interface Campaign {
  id: string;
  name: string;
  status: CampaignStatus;
  date: string;
  goal: string;
  budget: string;
  influencersFound: number | null;
  shortlisted: number | null;
  contacted: number | null;
  recruited: number | null;
}

export interface Influencer {
  id: string;
  name: string;
  avatar: string;
  platforms: string[];
  followers: string;
  audienceMatch: number;
  engagementRate: number;
  score: number;
  email: string | null;
  audienceLocation: string;
  vettingStatus: 'pending' | 'approved' | 'declined';
  criteria: string[];
  reasoning: string;
  category: string;
}

export interface ChatMessage {
  id: string;
  role: 'agent' | 'user';
  content: string;
  type?: 'text' | 'options' | 'summary' | 'action' | 'files';
  options?: string[];
  summary?: string;
  action?: { label: string; onClick?: string };
  files?: { name: string; size: string }[];
  timestamp: Date;
}

export const campaigns: Campaign[] = [
  {
    id: 'camp-1',
    name: 'Summer Fashion Launch',
    status: 'setup',
    date: 'Feb 15, 2026',
    goal: 'Promote our new summer collection to fashion influencers',
    budget: '$50,000',
    influencersFound: null,
    shortlisted: null,
    contacted: null,
    recruited: null,
  },
  {
    id: 'camp-2',
    name: 'Tech Product Review Campaign',
    status: 'discovery',
    date: 'Feb 15, 2026',
    goal: 'Promote our new summer collection to fashion influencers',
    budget: '$50,000',
    influencersFound: 12,
    shortlisted: 7,
    contacted: null,
    recruited: null,
  },
  {
    id: 'camp-3',
    name: 'Wellness Brand Awareness',
    status: 'outreach',
    date: 'Feb 15, 2026',
    goal: 'Promote our new summer collection to fashion influencers',
    budget: '$50,000',
    influencersFound: 100,
    shortlisted: 20,
    contacted: 15,
    recruited: null,
  },
  {
    id: 'camp-4',
    name: 'Healthy Morning Project',
    status: 'recruiting',
    date: 'Feb 15, 2026',
    goal: 'Recruit parenting influencers for Happy Oats healthy cereal launch',
    budget: '$15,000',
    influencersFound: 65,
    shortlisted: 47,
    contacted: 47,
    recruited: 15,
  },
];

export const influencers: Influencer[] = [
  {
    id: 'inf-1',
    name: 'Lauren Cohen',
    avatar: 'https://i.pravatar.cc/150?img=47',
    platforms: ['instagram', 'tiktok', 'x', 'youtube', 'facebook'],
    followers: '10M',
    audienceMatch: 78,
    engagementRate: 6.8,
    score: 99,
    email: 'lauren@email.com',
    audienceLocation: 'US',
    vettingStatus: 'approved',
    category: 'Food',
    criteria: ['Breakfast Oriented', 'Authentic Lifestyle', 'Family Friendly'],
    reasoning: 'Lauren is an exciting fit for Kelloggs, demonstrating a solid connection to nutrition and creating engaging, relatable food content. However, she tends to focus less on family-oriented themes and the advocacy of legacy brands.',
  },
  {
    id: 'inf-2',
    name: 'Werner Daniels',
    avatar: 'https://i.pravatar.cc/150?img=11',
    platforms: ['instagram', 'tiktok', 'x', 'youtube', 'facebook'],
    followers: '10M',
    audienceMatch: 78,
    engagementRate: 6.8,
    score: 99,
    email: 'werner@email.com',
    audienceLocation: 'US',
    vettingStatus: 'approved',
    category: 'Lifestyle',
    criteria: ['Healthy Lifestyle', 'Nutrition Oriented', 'No Competitors'],
    reasoning: 'Werner is an engaging food creator focused on nutrition and innovative recipes. While less family-centered, his content offers fresh, health-conscious meal ideas that appeal to those seeking balanced, flavorful dishes.',
  },
  {
    id: 'inf-3',
    name: 'Joana Jone',
    avatar: 'https://i.pravatar.cc/150?img=25',
    platforms: ['instagram', 'tiktok', 'x', 'youtube', 'facebook'],
    followers: '10M',
    audienceMatch: 78,
    engagementRate: 6.8,
    score: 99,
    email: null,
    audienceLocation: 'US',
    vettingStatus: 'pending',
    category: 'Lifestyle',
    criteria: ['Breakfast Enthusiast', 'Foody Lifestyle', 'Not Family Oriented'],
    reasoning: 'Joana is an exciting fit for Kelloggs, demonstrating a solid connection to nutrition and creating engaging, relatable food content. She tends to focus less on family-oriented themes.',
  },
  {
    id: 'inf-4',
    name: 'Jenny Wilson',
    avatar: 'https://i.pravatar.cc/150?img=32',
    platforms: ['instagram', 'facebook', 'x', 'tiktok'],
    followers: '8.2M',
    audienceMatch: 82,
    engagementRate: 5.9,
    score: 95,
    email: 'jenny@email.com',
    audienceLocation: 'US',
    vettingStatus: 'approved',
    category: 'Parenting',
    criteria: ['Family Oriented', 'Health Conscious', 'Authentic'],
    reasoning: 'Jenny is a great fit with strong parenting content and a highly engaged US audience.',
  },
  {
    id: 'inf-5',
    name: 'Dianne Russell',
    avatar: 'https://i.pravatar.cc/150?img=44',
    platforms: ['instagram', 'facebook', 'x', 'tiktok'],
    followers: '5.1M',
    audienceMatch: 77,
    engagementRate: 7.2,
    score: 91,
    email: 'dianne@email.com',
    audienceLocation: 'US',
    vettingStatus: 'approved',
    category: 'Lifestyle',
    criteria: ['Wellness Focused', 'Clean Eating', 'Positive Messaging'],
    reasoning: 'Dianne creates wellness-forward content that aligns well with healthy cereal messaging.',
  },
  {
    id: 'inf-6',
    name: 'Robert Fox',
    avatar: 'https://i.pravatar.cc/150?img=12',
    platforms: ['instagram', 'facebook', 'x', 'tiktok'],
    followers: '3.8M',
    audienceMatch: 79,
    engagementRate: 8.1,
    score: 88,
    email: 'robert@email.com',
    audienceLocation: 'US',
    vettingStatus: 'approved',
    category: 'Food',
    criteria: ['Recipe Creator', 'Family Meals', 'Breakfast Lover'],
    reasoning: 'Robert specializes in family recipes and morning routines, perfect for a cereal brand.',
  },
  {
    id: 'inf-7',
    name: 'Esther Howard',
    avatar: 'https://i.pravatar.cc/150?img=47',
    platforms: ['instagram', 'facebook', 'x', 'tiktok'],
    followers: '2.9M',
    audienceMatch: 68,
    engagementRate: 6.5,
    score: 84,
    email: 'esther@email.com',
    audienceLocation: 'US',
    vettingStatus: 'approved',
    category: 'Parenting',
    criteria: ['Kids Content', 'Morning Routines', 'Authentic'],
    reasoning: 'Esther focuses on parenting and morning routines with a highly engaged community.',
  },
  {
    id: 'inf-8',
    name: 'Savannah Nguyen',
    avatar: 'https://i.pravatar.cc/150?img=9',
    platforms: ['instagram', 'facebook', 'x', 'tiktok'],
    followers: '1.7M',
    audienceMatch: 68,
    engagementRate: 9.3,
    score: 82,
    email: 'savannah@email.com',
    audienceLocation: 'US',
    vettingStatus: 'approved',
    category: 'Lifestyle',
    criteria: ['Health & Wellness', 'Young Families', 'Engaging'],
    reasoning: 'High engagement rate and young family audience make Savannah a cost-effective choice.',
  },
];

export const outreachEmail = {
  subject: 'Exciting Collaboration Opportunity with Happy Oats!',
  body: `Hi {firstName},

I hope this message finds you well! My name is Ran, and I'm part of the team at Happy Oats.

We recently came across your breathtaking content about family life and healthy mornings. The way you authentically showcase nutritious, joyful meal times really stood out to us. Your genuine approach to parenting and healthy eating aligns beautifully with our mission to make mornings easier and more nourishing for families everywhere.

We'd love to explore a new collaboration where we can combine your unique voice with our goal of inspiring families to start their days with Happy Oats. If you're open to it, let's connect and create something meaningful together.

Looking forward to the possibility of working with you!

Best regards,
Ran

Happy Oats`,
};

export const agentGoalMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    role: 'agent',
    content: 'What campaign are you looking to create?',
    type: 'text',
    timestamp: new Date(),
  },
];
