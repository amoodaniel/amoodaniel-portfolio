/* All content for the /ai page. Edit copy, links and videos here. */

export const xHandle = 'amoodaniel_';
export const xProfileUrl = 'https://x.com/amoodaniel_';
export const instagramHandle = 'amoodaniel_';
export const instagramProfileUrl = 'https://www.instagram.com/amoodaniel_/';

export type AiSource = 'x' | 'instagram';

export interface AiUnlockPlatform {
  name: string;
  choiceLabel: string;
  followLabel: string;
  handle: string;
  profileUrl: string;
  helper: string;
  placeholder: string;
  invalidLinkError: string;
}

export const unlockPlatforms: Record<AiSource, AiUnlockPlatform> = {
  x: {
    name: 'X',
    choiceLabel: 'I came from X',
    followLabel: 'Follow on X',
    handle: xHandle,
    profileUrl: xProfileUrl,
    helper: 'Go back to the post on X that led you here, tap Share, then Copy link, and paste it here.',
    placeholder: `https://x.com/${xHandle}/status/...`,
    invalidLinkError:
      'That does not look like a link to a post on X. Copy it from the Share menu and try again.',
  },
  instagram: {
    name: 'Instagram',
    choiceLabel: 'I came from Instagram',
    followLabel: 'Follow on Instagram',
    handle: instagramHandle,
    profileUrl: instagramProfileUrl,
    helper:
      'Go back to the post on Instagram that led you here, tap the paper plane or the three dots, then Copy link, and paste it here.',
    placeholder: 'https://www.instagram.com/p/...',
    invalidLinkError:
      'That does not look like a link to a post on Instagram. Copy it from the Share menu and try again.',
  },
};

/* Selar link for the paid guide. While this is an empty string the page shows
   a disabled "Coming soon" button instead of "Get it on Selar". */
export const paidGuideUrl = 'https://selar.com/w939377347';

export const aiHero = {
  kicker: 'AI',
  headline: 'AI videos that look real.',
  sub: 'Guides, prompts and videos from my experiments with Claude and Higgsfield. African stories, shot like a phone video, with realistic AI-made characters.',
};

export const freeGuide = {
  title: 'Your first AI phone video',
  description:
    'Make a 15 second video of a person who does not exist. They talk to camera, with sound, and it looks like it was filmed on a phone. This guide shows you how I made mine. 13 short pages, the exact prompts I used, what it costs in credits and the fixes for the problems you will hit first. Copy, paste and make your first one today. A prompts file comes with it.',
  cover: '/lovable-uploads/ai-free-guide-cover.jpg',
  coverAlt: 'Cover of the free guide, How to make an AI video that looks like a real phone video',
  pdfUrl: '/downloads/ai-free-guide-first-video.pdf',
  promptsUrl: '/downloads/ai-free-guide-prompts.txt',
};

export const paidGuide = {
  title: 'The Dinner Scene',
  description:
    'The advanced step-by-step guide. How to make a group scene with four people, a moving camera and a bill that nobody wants to open. It covers the full prompt, timing, the mistakes AI makes with glasses, paper and mouths, three cheap ways to fix them, a continuity checklist and story ideas.',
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
