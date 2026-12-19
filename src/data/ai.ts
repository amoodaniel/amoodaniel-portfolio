/* All content for the /ai page. Edit copy, links and videos here. */

export const xHandle = 'amoodaniel_';
export const xProfileUrl = 'https://x.com/amoodaniel_';

/* Selar link for the paid guide. While this is an empty string the page shows
   a disabled "Coming soon" button instead of "Get it on Selar". */
export const paidGuideUrl = '';

export const aiHero = {
  kicker: 'AI',
  headline: 'AI videos that look real.',
  sub: 'Guides, prompts and videos from my experiments with Claude and Higgsfield. Nigerian stories, shot like a phone video, with nobody real in them.',
};

export const freeGuide = {
  title: 'Your first AI phone video',
  description:
    'A 13 page step by step guide to making a realistic 15 second video of a person who does not exist, with sound. It includes the exact prompts I used, a cost breakdown and a fix list. A prompts file comes with it.',
  cover: '/lovable-uploads/ai-free-guide-cover.jpg',
  coverAlt: 'Cover of the free guide, How to make an AI video that looks like a real phone video',
  pdfUrl: '/downloads/ai-free-guide-first-video.pdf',
  promptsUrl: '/downloads/ai-free-guide-prompts.txt',
};

export const paidGuide = {
  title: 'The Dinner Scene',
  description:
    'The advanced guide. How to make a group scene with four people, a moving camera and a bill that nobody wants to open. It covers the full prompt, timing, the mistakes AI makes with glasses, paper and mouths, three cheap ways to fix them, a continuity checklist and story ideas. 16 pages.',
  cover: '/lovable-uploads/ai-paid-guide-cover.jpg',
  coverAlt: 'Cover of the paid guide, The Dinner Scene',
};

export interface AiVideo {
  title: string;
  note: string;
  poster: string;
  url: string;
  label: string;
}

export const videos: AiVideo[] = [
  {
    title: 'The dinner bill',
    note: 'Nobody in this video is real. Four friends, one bill, made with Claude and Higgsfield.',
    poster: '/lovable-uploads/ai-dinner-video-poster.jpg',
    url: 'https://x.com/amoodaniel_/status/2133942513169789263',
    label: 'Watch on X',
  },
];

export const aiClosing = {
  text: 'Need this for your organisation? I build AI and data tools for NGOs.',
  button: 'Book a call',
};

export const aiDisclosure =
  'Nobody in these videos is real. They were made with Claude and Higgsfield. Prompts, prices and menus were checked in December 2026 and may change.';
