import Icon from './Icon';

export default function QtyStepper({ value, onChange, min = 1, max = 20, size = 'md', label = 'Quantité' }) {
  return (
    <div className={`qty qty--${size}`} role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min && min > 0} aria-label="Diminuer la quantité">
        <Icon name="minus" size={16} stroke={1.8} />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Augmenter la quantité">
        <Icon name="plus" size={16} stroke={1.8} />
      </button>
    </div>
  );
}
