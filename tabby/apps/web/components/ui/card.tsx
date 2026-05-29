import { HTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={twMerge(
        "rounded-xl border border-gray-200 bg-white p-4 shadow-sm",
        className,
      )}
      {...rest}
    />
  );
}
