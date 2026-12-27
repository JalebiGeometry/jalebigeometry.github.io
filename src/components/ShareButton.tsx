import { t } from '../i18n';
import { useCopyLink } from '../lib/useCopyLink';
import { Icon } from './Icon';

/** Opens the device's share sheet for this page. Without one, it copies the address. */
export function ShareButton() {
  const { copied, copy } = useCopyLink();
  const share = () => {
    if (!navigator.share) return copy();
    navigator.share({ title: document.title, url: location.href }).catch((error: DOMException) => {
      if (error.name !== 'AbortError') copy(); // closing the share sheet is not an error
    });
  };
  return (
    <button type="button" className="tool" aria-label={t.share} title={t.share} onClick={share}>
      <Icon name={copied ? 'done' : 'share'} />
      <span className="bubble" role="status">{copied && t.linkCopied}</span>
    </button>
  );
}
