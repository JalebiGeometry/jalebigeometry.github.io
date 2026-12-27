import { useEffect, useState } from 'react';

/** Copies the address of this page, which holds everything that was chosen on it. */
export function useCopyLink() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
    } catch {
      prompt('', location.href); // no access to the clipboard
    }
  };
  return { copied, copy };
}
