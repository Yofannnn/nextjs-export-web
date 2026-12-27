import type { RfqStatus } from "./types";
import { STATUS_STYLE } from "./labels";

export function RfqStatusBadge({ status }: { status: RfqStatus }) {
  const { label, className } = STATUS_STYLE[status];
  return <span className={`inline-block rounded-sm px-2 py-1 text-xs font-semibold ${className}`}>{label}</span>;
}
