export function RiskNotice({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs leading-relaxed text-[#6b6b73] ${className}`}>
      <b>Risk warning:</b> tokenized stocks are volatile and you can lose money. Nothing here is
      financial advice or a promise of returns. Availability depends on your region and eligibility.
      Agent drafts can be wrong, so check every basket before you confirm.
    </p>
  );
}
