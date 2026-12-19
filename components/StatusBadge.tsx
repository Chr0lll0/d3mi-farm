import type { CattleStatus, PaymentStatus } from "@/lib/types";

interface CattleStatusBadgeProps {
  status: CattleStatus;
  size?: "sm" | "md";
}

export function CattleStatusBadge({
  status,
  size = "sm",
}: CattleStatusBadgeProps) {
  const styles: Record<CattleStatus, string> = {
    TERSEDIA: "bg-[#0B2242] text-[#F2DFBA] border-[#0B2242]",
    TERBOOKING: "bg-[#F2DFBA] text-[#0B2242] border-[#0B2242]",
    TERJUAL: "bg-[#A51420] text-[#FAF6EE] border-[#0B2242]",
  };

  const dotStyles: Record<CattleStatus, string> = {
    TERSEDIA: "bg-[#F2DFBA]",
    TERBOOKING: "bg-[#A51420]",
    TERJUAL: "bg-[#FAF6EE]",
  };

  const sizeClass =
    size === "md"
      ? "px-3 py-1 text-xs tracking-wider"
      : "px-2.5 py-0.5 text-[11px] tracking-wider";

  return (
    <span
      className={`inline-flex items-center gap-1.5 border-2 font-extrabold uppercase ${styles[status]} ${sizeClass}`}
    >
      <span className={`h-2 w-2 shrink-0 ${dotStyles[status]}`} />
      {status}
    </span>
  );
}

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
}

export function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
  const styles: Record<PaymentStatus, string> = {
    DP: "bg-[#F2DFBA] text-[#0B2242] border-[#0B2242]",
    LUNAS: "bg-[#0B2242] text-[#F2DFBA] border-[#0B2242]",
    BATAL: "bg-[#A51420] text-[#FAF6EE] border-[#0B2242]",
  };

  return (
    <span
      className={`inline-flex items-center border-2 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${styles[status]}`}
    >
      {status}
    </span>
  );
}
