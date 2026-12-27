interface Props {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}

/** The brand's hexagon-handled slider, from 0 to `max`. */
export function HexSlider({ label, value, max, onChange }: Props) {
  return (
    <input
      className="hex-slider"
      type="range"
      aria-label={label}
      aria-valuetext={String(Number(value.toFixed(1)))}
      max={max}
      step="any"
      value={value}
      onChange={(e) => onChange(+e.target.value)}
    />
  );
}
