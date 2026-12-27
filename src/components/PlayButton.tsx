import { t } from '../i18n';
import { Icon } from './Icon';

export const PlayButton = ({ playing, onClick }: { playing: boolean; onClick(): void }) => (
  <button type="button" className="play" aria-label={playing ? t.pause : t.run} title={playing ? t.pause : t.run} onClick={onClick}>
    <Icon name={playing ? 'pause' : 'play'} />
  </button>
);
