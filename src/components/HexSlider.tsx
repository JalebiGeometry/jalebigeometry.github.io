interface Props {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number | 'any';
  onChange: (value: number) => void;
}

/** The brand's hexagon-handled slider. */
export function HexSlider({ label, value, min = 0, max = 100, step = 'any', onChange }: Props) {
  return (
    <input
      className="hex-slider"
      type="range"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(+e.target.value)}
    />
  );
}
