import { Icon } from '../../components/Icon';
import { t } from '../../i18n';
import { isSquare, squareUp } from './math';
import { ARRIVED, useValue, type Store } from './store';

/** Between the two unit vectors: keeps them at a right angle and equally long, so that there is only one to move. */
export function LockButton({ store, onToggle }: { store: Store; onToggle?(): void }) {
  const locked = useValue(store, (s) => s.locked);
  const toggle = () => {
    onToggle?.();
    const { targets } = store.get();
    if (locked) return store.set({ locked: false });
    if (isSquare(targets.feel) && isSquare(targets.numbers)) return store.set({ locked: true });
    // Shows where the second one went.
    store.set({ locked: true, targets: { feel: squareUp(targets.feel), numbers: squareUp(targets.numbers) }, time: ARRIVED, playing: false });
  };
  return (
    <button type="button" className="mx-lock" aria-pressed={locked} aria-label={t.lock} title={t.lock} onClick={toggle}>
      <Icon name={locked ? 'locked' : 'unlocked'} />
    </button>
  );
}
