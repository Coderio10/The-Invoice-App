export default function StatusBadge({ status }) {
  const classes = {
    paid: 'status-badge status-paid',
    pending: 'status-badge status-pending',
    draft: 'status-badge status-draft',
  };

  const dotColors = {
    paid: 'bg-[#33D69F]',
    pending: 'bg-[#FF8F00]',
    draft: 'bg-dark-5 dark:bg-light-2',
  };

  return (
    <span className={classes[status] || classes.draft} role="status">
      <span className={`w-2 h-2 rounded-full ${dotColors[status] || dotColors.draft}`} />
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );
}
