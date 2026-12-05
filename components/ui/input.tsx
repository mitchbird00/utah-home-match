import * as React from "react";
import { cn } from "@/lib/utils";
export const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(({ className, type, ...props }, ref) => <input type={type} className={cn("flex h-11 w-full rounded-[10px] border border-[#dce4df] bg-white px-3 py-2 text-sm text-ink outline-none placeholder:text-muted focus-visible:border-[#137c69] focus-visible:ring-2 focus-visible:ring-[#137c69]/15 disabled:cursor-not-allowed disabled:opacity-50", className)} ref={ref} {...props}/>);
Input.displayName = "Input";
