export type ChapterId =
  | 'vault'
  | 'local-keys'
  | 'ai-agents'
  | 'safeguards'
  | 'quantum-core'
  | 'ecosystem';

export interface ChapterContent {
  id: ChapterId;
  index: string;
  navLabel: string;
  stratum: string;
  heading: string;
  body: string;
  detail: string;
}

export const SITE = {
  name: 'Turq Wallet',
  domain: 'https://turqwallet.xyz',
  appUrl: 'https://app.turqwallet.xyz',
  docsUrl: 'https://docs.turqwallet.xyz',
  title: 'Turq Wallet | Post-Quantum Web Wallet for Stellar',
  description:
    'Open-source, self-custody post-quantum web wallet and safe AI-agent MCP interface built for Stellar Protocol 30.',
  tagline: 'Open-source, self-custody post-quantum web wallet on Stellar Protocol 30.',
  modelPath: '/assets/turq-quantum-vault.glb',
  darkLogoPath: '/assets/dark-mode-logo.png',
  lightLogoPath: '/assets/light-mode-logo.png',
} as const;

export const TOP_NAV_LINKS = [
  { label: 'Vault', chapterIndex: 0 },
  { label: 'AI Agents', chapterIndex: 2 },
  { label: 'Security', chapterIndex: 4 },
  { label: 'Docs', href: SITE.docsUrl, external: true },
] as const;

export const SOCIAL_LINKS = [
  { label: 'X', href: 'https://x.com/turqwallet' },
  { label: 'Discord', href: 'https://discord.gg/turqwallet' },
  { label: 'GitHub', href: 'https://github.com/turqwallet' },
  { label: 'Telegram', href: 'https://t.me/turqwallet' },
] as const;

export const CHAPTERS: readonly ChapterContent[] = [
  {
    id: 'vault',
    index: '01',
    navLabel: 'Overview',
    stratum: 'Assembled Vault',
    heading: 'A quantum-ready wallet, built for Stellar.',
    body: 'Turq is an open-source, self-custody web wallet with built-in AI assistant controls. Create a post-quantum Stellar account right in your browser, with no extension to install.',
    detail: 'Live on Stellar Testnet · Open source (MIT / Apache-2.0)',
  },
  {
    id: 'local-keys',
    index: '02',
    navLabel: 'Your Keys',
    stratum: 'Local Browser Vault',
    heading: 'Your 24 words stay only with you.',
    body: 'Your wallet starts from a standard 24-word recovery phrase encrypted on your device. Restore the exact same Stellar account anywhere, while every signature happens locally in your browser.',
    detail: 'Zero server custody · Encrypted locally with your passphrase',
  },
  {
    id: 'ai-agents',
    index: '03',
    navLabel: 'AI Agents',
    stratum: 'Agent Policy Guardrails',
    heading: 'Safe access for AI assistants.',
    body: 'Connect Claude, Cursor, or custom AI agents using limited, revocable access tokens instead of your recovery phrase. Set per-transfer caps, daily spending limits, and approved destinations.',
    detail: 'Built for MCP · Agents propose, you approve',
  },
  {
    id: 'safeguards',
    index: '04',
    navLabel: 'Safeguards',
    stratum: 'Approval & Freeze Shield',
    heading: 'Clear previews and instant lockdown.',
    body: 'AI agents can never move funds on their own. Every proposed transfer or app action waits in your approval queue with plain risk alerts, and one-click Emergency Freeze locks everything immediately.',
    detail: 'Human-in-the-loop signing · Instant revoke and freeze',
  },
  {
    id: 'quantum-core',
    index: '05',
    navLabel: 'Quantum',
    stratum: 'ML-DSA-65 Quantum Core',
    heading: 'Protected today, ready for tomorrow.',
    body: 'Your account is secured on-chain by NIST-standardized ML-DSA-65 signatures. Use the built-in Quantum Audit to check classic Stellar accounts for exposure and migrate funds step by step.',
    detail: 'Post-quantum ML-DSA-65 · Built-in account audit and migration',
  },
  {
    id: 'ecosystem',
    index: '06',
    navLabel: 'Ecosystem',
    stratum: 'Stellar Protocol 30',
    heading: 'Explore Stellar apps, live on Testnet.',
    body: 'Try savings vaults, attestations, and Stellar apps directly from the web wallet with sponsored test fees. Full technical specs, guides, and API details live in the documentation.',
    detail: 'app.turqwallet.xyz · docs.turqwallet.xyz',
  },
] as const;
