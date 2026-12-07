export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span
      className="grid place-items-center rounded-xl bg-[#17171a] font-black text-[#F0B90B]"
      style={{ width: size, height: size, fontSize: size * 0.5 }}
      aria-hidden
    >
      S
    </span>
  );
}
