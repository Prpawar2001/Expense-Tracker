import { InputHTMLAttributes, forwardRef } from "react";
import { twMerge } from "tailwind-merge";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...rest }, ref) => (
    <input
      ref={ref}
      className={twMerge(
        "block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm",
        "focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30",
        "placeholder:text-gray-400 disabled:bg-gray-50",
        className,
      )}
      {...rest}
    />
  ),
);
Input.displayName = "Input";
