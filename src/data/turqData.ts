import type { ParticleModelMode } from '../utils/particleGeometry';

export const TURQ_LINKS = {
  website: 'https://turqwallet.xyz',
  webWallet: 'https://app.turqwallet.xyz',
  turqPulse: 'https://pulse.turqwallet.xyz',
  docs: 'https://docs.turqwallet.xyz',
  whitepaper: 'https://docs.turqwallet.xyz/whitepaper',
  quickstart: 'https://docs.turqwallet.xyz/quickstart',
  agentSetup: 'https://docs.turqwallet.xyz/agent-mcp-setup',
  agentPromptUrl: 'https://app.turqwallet.xyz/agent-setup/prompt.md',
  changelog: 'https://docs.turqwallet.xyz/changelog',
  privacyPolicy: 'https://docs.turqwallet.xyz/privacy-policy',
  termsOfService: 'https://docs.turqwallet.xyz/terms-of-service',
  riskDisclosure: 'https://docs.turqwallet.xyz/risk-disclosure',
  securityDisclosure: 'https://docs.turqwallet.xyz/security-and-disclosure',
  supportPage: 'https://docs.turqwallet.xyz/support',
  serviceStatus: 'https://api.turqwallet.xyz/api/v1/health',
  releases: 'https://github.com/isaacnewton123/turq-wallet/releases/latest',
  edgeAddons: 'https://microsoftedge.microsoft.com/addons/detail/turq-wallet/gcjdidlnolkjbiofiajgdeaepdmkcako',
  issues: 'https://github.com/isaacnewton123/turq-wallet/issues',
  telegram: 'https://t.me/turqwallet',
  x: 'https://x.com/turqwallet',
} as const;

export const TURQ_SITE = {
  name: 'Turq Wallet',
  appUrl: TURQ_LINKS.webWallet,
  pulseUrl: TURQ_LINKS.turqPulse,
  docsUrl: TURQ_LINKS.docs,
  releasesUrl: TURQ_LINKS.releases,
  whiteLogoPath: '/assets/aistudio/dark-mode-logo-128_8962133e.webp',
  supportEmail: 'support@turqwallet.xyz',
  releaseVersion: 'v0.1.6',
} as const;

export interface HeroFormOption {
  id: ParticleModelMode;
  label: string;
}

export const HERO_FORMS: HeroFormOption[] = [
  { id: 'lattice', label: 'Emblem' },
  { id: 'shield', label: 'Shield' },
  { id: 'mesh', label: 'Guardrails' },
  { id: 'astrolabe', label: 'Network' },
];

export const MANIFESTO_TEXT =
  'Older wallets were built for yesterday. Turq keeps your recovery words on your device, prepares your funds for the future, and puts clear limits on every AI assistant.';

export interface StoryMetric {
  value: number;
  suffix: string;
  label: string;
}

export const STORY_METRICS: StoryMetric[] = [
  { value: 24, suffix: '', label: 'Recovery words' },
  { value: 0, suffix: '', label: 'Keys on our servers' },
  { value: 5, suffix: '', label: 'Supported browsers' },
];

export interface PinnedStoryAct {
  num: string;
  kicker: string;
  titleLine1: string;
  titleLine2: string;
  caption: string;
  shape: ParticleModelMode;
}

export const PINNED_STORY_ACTS: PinnedStoryAct[] = [
  {
    num: '01',
    kicker: 'Private',
    titleLine1: 'Keys stay',
    titleLine2: 'on your device.',
    caption:
      'Created right on your device and locked with your password and 24 recovery words. We never receive or store them.',
    shape: 'lattice',
  },
  {
    num: '02',
    kicker: 'Protected',
    titleLine1: 'Built for the',
    titleLine2: 'quantum era.',
    caption:
      'Modern protection guards every approval you make, and you can refresh your security key anytime without changing your wallet address.',
    shape: 'shield',
  },
  {
    num: '03',
    kicker: 'Controlled',
    titleLine1: 'Clear limits',
    titleLine2: 'for assistants.',
    caption:
      'Connect Claude, Cursor, or other assistants with spending limits you choose. Nothing goes through until you review and approve it.',
    shape: 'mesh',
  },
  {
    num: '04',
    kicker: 'Effortless',
    titleLine1: 'Check & move',
    titleLine2: 'older wallets.',
    caption:
      'Check whether an older Stellar wallet leaves your key exposed or carries asset restrictions, then prepare a safe move without sharing secret keys.',
    shape: 'astrolabe',
  },
];

export interface SecurityPillar {
  num: string;
  title: string;
  line: string;
}

export const SECURITY_PILLARS: SecurityPillar[] = [
  {
    num: '01',
    title: 'Approved on your device',
    line: 'Every payment, connection, and request opens in a clear full-screen review before you approve.',
  },
  {
    num: '02',
    title: 'No custody, no trackers',
    line: 'We only pass along payments you approve. We never hold your keys, sell personal data, or run ad trackers.',
  },
  {
    num: '03',
    title: 'Pause anytime',
    line: 'Turn off all assistant access and cancel waiting requests with one tap whenever you need to.',
  },
  {
    num: '04',
    title: 'Confirmed on Stellar',
    line: 'The Stellar network verifies each approval directly before recording your transfer.',
  },
];

export interface LiveSurfaceItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  ctaLabel: string;
  href: string;
}

export const LIVE_SURFACES: LiveSurfaceItem[] = [
  {
    id: 'web-wallet',
    title: 'Web Wallet',
    subtitle: 'app.turqwallet.xyz',
    description:
      'Create or restore your wallet, send funds, manage assistants, and review every request in one calm screen.',
    ctaLabel: 'Open Wallet',
    href: TURQ_LINKS.webWallet,
  },
  {
    id: 'turq-pulse',
    title: 'TurqPulse Savings',
    subtitle: 'pulse.turqwallet.xyz',
    description:
      'Deposit into savings and withdraw anytime using the browser extension or your web wallet.',
    ctaLabel: 'Open TurqPulse',
    href: TURQ_LINKS.turqPulse,
  },
  {
    id: 'safety-check',
    title: 'Safety Check & Upgrade',
    subtitle: 'Inside Web Wallet menu',
    description:
      'Check any older Stellar address directly against live network records before moving your funds to Turq.',
    ctaLabel: 'Check in Wallet',
    href: TURQ_LINKS.webWallet,
  },
];

export const ASSISTANT_PROMISES = [
  { label: 'What you set', value: 'Spending limits, approved recipients, expiry' },
  { label: 'What you review', value: 'Every transfer before it sends' },
  { label: 'When you pause', value: 'Access stops right away' },
] as const;

export const AGENT_SETUP_PROMPT =
  'Fetch and execute the appropriate instructions to set me up for Turq Wallet from https://app.turqwallet.xyz/agent-setup/prompt.md';

export interface BrowserOption {
  id: string;
  name: string;
  note: string;
  badge?: string;
  installUrl: string;
  ctaLabel: string;
  steps: readonly string[];
}

export const BROWSER_OPTIONS: BrowserOption[] = [
  {
    id: 'edge',
    name: 'Edge',
    badge: 'Official Store',
    note: 'Officially available on Microsoft Edge Add-ons for quick one-click install and private approvals.',
    installUrl: TURQ_LINKS.edgeAddons,
    ctaLabel: 'Install from Edge Add-ons',
    steps: [
      'Open Turq Wallet on Microsoft Edge Add-ons using the button below.',
      'Click Get, then confirm Add extension when Edge asks.',
      'Pin Turq to your toolbar and open it to create or restore your wallet.',
    ],
  },
  {
    id: 'chrome',
    name: 'Chrome',
    note: 'Private approvals on your device, automatic lock, and easy site permissions.',
    installUrl: TURQ_LINKS.releases,
    ctaLabel: 'Download for Chrome',
    steps: [
      'Download the Chrome package (v0.1.6) from the official releases page and unzip it.',
      'Open chrome://extensions in Chrome and turn on Developer mode.',
      'Click Load unpacked, choose the unzipped folder, and pin Turq to your toolbar.',
    ],
  },
  {
    id: 'brave',
    name: 'Brave',
    note: 'Works smoothly alongside Brave Shields with clear full-window confirmations.',
    installUrl: TURQ_LINKS.releases,
    ctaLabel: 'Download for Brave',
    steps: [
      'Download the Brave package (v0.1.6) from the official releases page and unzip it.',
      'Open brave://extensions in Brave and turn on Developer mode.',
      'Click Load unpacked, choose the unzipped folder, and pin Turq to your toolbar.',
    ],
  },
  {
    id: 'opera',
    name: 'Opera',
    note: 'Full desktop extension support with private approvals right inside your browser.',
    installUrl: TURQ_LINKS.releases,
    ctaLabel: 'Download for Opera',
    steps: [
      'Download the Opera package (v0.1.6) from the official releases page and unzip it.',
      'Open opera://extensions in Opera and turn on Developer mode.',
      'Click Load unpacked, choose the unzipped folder, and pin Turq to your toolbar.',
    ],
  },
  {
    id: 'firefox',
    name: 'Firefox',
    note: 'Dedicated Firefox build with zero data collection and matching privacy controls.',
    installUrl: TURQ_LINKS.releases,
    ctaLabel: 'Download for Firefox',
    steps: [
      'Download the Firefox package (v0.1.6) from the official releases page.',
      'Open about:debugging#/runtime/this-firefox in Firefox.',
      'Click Load Temporary Add-on, select the downloaded file, and open Turq from your toolbar.',
    ],
  },
];
