import { useEffect } from 'react';
import { ArrowUpRight, Download, X } from 'lucide-react';
import { BROWSER_OPTIONS, TURQ_LINKS, TURQ_SITE } from '../data/turqData';

interface ExtensionModalProps {
  open: boolean;
  onClose: () => void;
}

export function ExtensionModal({ open, onClose }: ExtensionModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="extension-modal-title"
      aria-describedby="extension-modal-description"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060909]/85 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border border-[#f6f5f0]/[0.14] bg-[#0c1719] p-6 text-[#f6f5f0] shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono-num text-[11px] tracking-[0.14em] text-[#2dd4bf] uppercase">
              Browser Extension · {TURQ_SITE.releaseVersion}
            </p>
            <h2
              id="extension-modal-title"
              className="font-display mt-2 text-2xl font-medium tracking-tight text-[#f6f5f0]"
            >
              Install Turq on desktop
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close extension dialog"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#f6f5f0]/15 text-[#a6b7ba] transition-colors hover:border-[#2dd4bf] hover:text-[#f6f5f0]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p
          id="extension-modal-description"
          className="mt-3 text-sm leading-relaxed text-[#a6b7ba]"
        >
          Install directly from Microsoft Edge Add-ons for one-click setup, or pick a desktop
          package from the official {TURQ_SITE.releaseVersion} release for other browsers.
        </p>

        <ul className="mt-6 divide-y divide-[#f6f5f0]/10 border-y border-[#f6f5f0]/10">
          {BROWSER_OPTIONS.map((browser) => {
            const isOfficialStore = Boolean(browser.badge);
            return (
              <li key={browser.id} className="flex items-center justify-between gap-4 py-3.5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-[#f6f5f0]">{browser.name}</p>
                    {browser.badge && (
                      <span className="rounded-full border border-[#2dd4bf]/30 bg-[#2dd4bf]/10 px-2 py-0.5 text-[10px] font-medium tracking-[0.04em] text-[#5eead4]">
                        {browser.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#a6b7ba]">{browser.note}</p>
                </div>
                <a
                  href={browser.installUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#2dd4bf] transition-colors hover:text-[#f6f5f0]"
                >
                  {isOfficialStore ? (
                    <>
                      <span>Edge Add-ons</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download</span>
                    </>
                  )}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <a
            href={TURQ_SITE.releasesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="turq-btn-light"
          >
            <span>All Packages ({TURQ_SITE.releaseVersion})</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <a
            href={TURQ_LINKS.securityDisclosure}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-[#a6b7ba] transition-colors hover:text-[#2dd4bf]"
          >
            How to verify downloads
          </a>
        </div>
      </div>
    </div>
  );
}
