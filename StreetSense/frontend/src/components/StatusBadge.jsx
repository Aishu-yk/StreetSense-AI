export default function StatusBadge({ status }) {
  const cls = {
    'Pending': 'badge-pending',
    'In Progress': 'badge-progress',
    'Resolved': 'badge-resolved',
  }[status] || 'badge-pending'
  return <span className={cls}>{status}</span>
}

export function PriorityBadge({ priority }) {
  const cls = {
    'High': 'badge-high',
    'Medium': 'badge-medium',
    'Low': 'badge-low',
  }[priority] || 'badge-low'
  return <span className={cls}>{priority}</span>
}
