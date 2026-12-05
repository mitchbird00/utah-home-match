import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#137c69] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50", {
  variants: {
    variant: { default: "bg-[#137c69] text-white hover:bg-[#0e6959]", destructive: "bg-red-600 text-white hover:bg-red-700", outline: "border border-[#dce4df] bg-white text-ink hover:bg-canvas", secondary: "bg-[#edf4f0] text-[#137c69] hover:bg-[#e3eee8]", ghost: "text-ink hover:bg-canvas", link: "text-[#137c69] underline-offset-4 hover:underline" },
    size: { default: "h-11 px-4 py-2", sm: "h-9 rounded-lg px-3", lg: "h-12 rounded-xl px-6 text-base", icon: "h-10 w-10" },
  }, defaultVariants: { variant: "default", size: "default" },
});
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { asChild?: boolean }
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Component = asChild ? Slot : "button";
  return <Component className={cn(buttonVariants({ variant, size }), className)} ref={ref} {...props}/>;
});
Button.displayName = "Button";
export { buttonVariants };
