interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={
        "border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden " +
        className
      }
    >
      {children}
    </div>
  );
}

export function CardHeader({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={
        "bg-gray-50 dark:bg-gray-800 px-4 py-2 " + className
      }
    >
      {children}
    </div>
  );
}
