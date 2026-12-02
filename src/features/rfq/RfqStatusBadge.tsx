import type { RfqStatus } from "./types";
import { STATUS_STYLE } from "./labels";

export function RfqStatusBadge({ status }: { status: RfqStatus }) {
  const { label, className } = STATUS_STYLE[status];
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${className}`}>{label}</span>;
}
