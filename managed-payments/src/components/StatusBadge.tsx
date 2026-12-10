const styles = {
  paid: 'bg-success',
  pending: 'bg-warning',
  failed: 'bg-danger',
  expired: 'bg-danger',
} as const

export function StatusBadge({ status }: { status: keyof typeof styles }) {
  return (
    <span
      className={`${styles[status]} px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-white uppercase`}
    >
      {status}
    </span>
  )
}
