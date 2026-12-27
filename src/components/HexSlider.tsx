interface Props {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}

/** The brand's hexagon-handled slider. */
export function HexSlider({ label, value, min = 0, max = 100, onChange }: Props) {
  return (
    <input
      className="hex-slider"
      type="range"
      aria-label={label}
      min={min}
      max={max}
      step="any"
      value={value}
      onChange={(e) => onChange(+e.target.value)}
    />
  );
}
