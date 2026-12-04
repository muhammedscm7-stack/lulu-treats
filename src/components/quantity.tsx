export function Quantity({
  value,
  onChange,
  disabled = false,
}: {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="inline-flex items-center rounded-full border border-chocolate/15 bg-white">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled}
        onClick={() => onChange(value - 1)}
        className="grid h-9 w-9 place-items-center text-lg disabled:opacity-40"
      >
        −
      </button>
      <span className="min-w-6 text-center text-sm font-semibold">{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || value >= 20}
        onClick={() => onChange(value + 1)}
        className="grid h-9 w-9 place-items-center text-lg disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}
