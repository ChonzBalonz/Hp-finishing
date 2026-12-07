import { useState } from 'react';
import { Check, Copy, Phone } from 'lucide-react';
import { SHOP_CONTACT } from '../data/finishingData';

export default function ClickToCallBar() {
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SHOP_CONTACT.phoneDisplay);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <div
      className="fixed bottom-4 right-4 z-30 flex items-center rounded-xl bg-[#1A1A1A] border border-[#A8906C]/50 shadow-xl overflow-hidden"
      aria-label="Direct phone contact"
    >
      <a
        href={SHOP_CONTACT.phoneHref}
        className="min-h-[46px] px-4 py-2.5 inline-flex items-center gap-2.5 text-[#ECEAE4] hover:bg-[#2B2A27] transition-colors whitespace-nowrap"
      >
        <Phone className="w-4 h-4 text-[#C2A984] shrink-0" />
        <span className="text-xs sm:text-sm font-semibold">
          <span className="sm:hidden">Call Shop</span>
          <span className="hidden sm:inline">Call {SHOP_CONTACT.phoneDisplay}</span>
        </span>
      </a>

      <button
        type="button"
        onClick={handleCopy}
        title={copied ? 'Phone number copied' : 'Copy phone number'}
        aria-label={copied ? 'Phone number copied' : `Copy ${SHOP_CONTACT.phoneDisplay}`}
        className="hidden sm:inline-flex min-h-[46px] px-3 items-center justify-center border-l border-[#C9C9C9]/15 text-[#C9C9C9] hover:text-[#C2A984] hover:bg-[#2B2A27] transition-colors"
      >
        {copied ? <Check className="w-4 h-4 text-[#C2A984]" /> : <Copy className="w-4 h-4" />}
      </button>
    </div>
  );
}
