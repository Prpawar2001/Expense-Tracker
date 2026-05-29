import { ButtonHTMLAttributes, forwardRef } from "react";
import { twMerge } from "tailwind-merge";

type Variant = "primary" | "secondary" | "ghost";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const styles: Record<Variant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50",
  secondary: "bg-white text-brand-600 border border-brand-600 hover:bg-brand-50",
  ghost: "bg-transparent text-brand-600 hover:bg-brand-50",
};

export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ variant = "primary", className, ...rest }, ref) => (
    <button
      ref={ref}
      className={twMerge(
        "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors",
        styles[variant],
        className,
      )}
      {...rest}
    />
  ),
);
Button.displayName = "Button";
