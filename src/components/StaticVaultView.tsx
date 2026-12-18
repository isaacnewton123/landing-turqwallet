import { SITE } from '../data/site';

const STRATA = [
  { code: '01', label: 'Assembled Vault', accent: false },
  { code: '02', label: 'Local Browser Keys', accent: true },
  { code: '03', label: 'AI Agent Guardrails', accent: false },
  { code: '04', label: 'Approval & Freeze Shield', accent: false },
  { code: '05', label: 'ML-DSA-65 Quantum Core', accent: true },
  { code: '06', label: 'Stellar Protocol 30', accent: false },
] as const;

/**
 * Clean, still architectural cutaway diagram shown when `prefers-reduced-motion: reduce`
 * is active or if WebGL is unavailable. Zero animations, complete information.
 */
export default function StaticVaultView() {
  return (
    <figure
      className="relative flex flex-col items-center justify-center border border-white/12 bg-[#0D1118] p-6 sm:p-8"
      aria-label="Six security layers of Turq Wallet"
    >
      <div className="mb-6 flex items-center gap-3">
        <img
          src={SITE.darkLogoPath}
          alt="Turq Wallet emblem"
          width={28}
          height={28}
          className="h-7 w-7 object-contain"
        />
        <span className="font-mono text-xs tracking-[0.14em] text-[#94A3B8] uppercase">
          Turq Vault Layers
        </span>
      </div>

      <div className="flex w-full max-w-sm flex-col gap-2.5">
        {STRATA.map((layer) => (
          <div
            key={layer.code}
            className={`flex items-center justify-between border px-4 py-3 ${
              layer.accent
                ? 'border-[#38BDF8]/50 bg-[#38BDF8]/8 text-[#EEF2F7]'
                : 'border-white/12 bg-[#07090D] text-[#EEF2F7]'
            }`}
          >
            <span className="font-mono text-xs text-[#38BDF8] tabular-nums">
              {layer.code}
            </span>
            <span className="text-sm font-medium tracking-tight">{layer.label}</span>
          </div>
        ))}
      </div>

      <figcaption className="mt-5 text-center text-xs text-[#94A3B8]">
        Six security layers of the Turq Wallet architecture.
      </figcaption>
    </figure>
  );
}
