// Circular progress ring. `value` is 0..1.
export default function Ring({ value, size = 40, stroke = 4, color = 'var(--accent)', track = 'var(--track)', children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        {value > 0 && (
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
                  strokeLinecap="round" strokeDasharray={`${c * Math.min(1, value)} ${c}`}
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  style={{ transition: 'stroke-dasharray .45s cubic-bezier(.2,.8,.2,1)' }} />
        )}
      </svg>
      {children != null && <div className="ring-center">{children}</div>}
    </div>
  );
}
