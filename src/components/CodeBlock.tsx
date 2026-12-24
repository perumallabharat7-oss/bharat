import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  label?: string;
  language?: string;
}

export function CodeBlock({ code, label, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#ece7e1] bg-[#1f1d1b] text-[#f7f4f0] overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 bg-[#292623] border-b border-white/10">
        <div className="flex items-center gap-2 text-xs text-[#d6cfc7] min-w-0">
          <span className="truncate font-mono">{label || language || 'code'}</span>
          {label && language ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[#ffac47] shrink-0">{language}</span>
            </>
          ) : null}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#f7f4f0] hover:text-white bg-white/10 hover:bg-white/15 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Copy code"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#ffac47]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-4 text-[13px] leading-relaxed overflow-x-auto slim-scroll font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}
