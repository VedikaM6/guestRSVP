interface BadgeProps {
  status: "pending" | "accepted" | "declined";
  children?: React.ReactNode;
}

export default function Badge({ status, children }: BadgeProps) {
  const label = children ?? status;
  const classes = {
    pending: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
    accepted: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    declined: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  };
  return (
    <span
      className={
        "inline-block px-2 py-0.5 rounded text-sm font-medium " + classes[status]
      }
    >
      {label}
    </span>
  );
}
