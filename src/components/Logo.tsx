// An "S" trail that ends at its cited source. Keep in step with app/icon.svg.
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" style={{ flexShrink: 0 }} aria-hidden>
      <rect width="64" height="64" rx="18" fill="#0000FF" />
      <path d="M33 18H26a7 7 0 0 0 0 14h12a7 7 0 0 1 0 14H20" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
      <circle cx="46" cy="18" r="5.5" fill="#9DB5FF" />
    </svg>
  );
}
