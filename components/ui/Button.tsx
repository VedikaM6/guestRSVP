import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
  children: React.ReactNode;
}

export default function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const base =
    "px-4 py-2 rounded-md font-medium disabled:opacity-50 transition-colors ";
  const variants = {
    primary: "bg-gray-900 text-white hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-200",
    secondary: "border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800",
    danger: "text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30",
  };
  return (
    <button
      className={base + variants[variant] + " " + className}
      {...props}
    >
      {children}
    </button>
  );
}
