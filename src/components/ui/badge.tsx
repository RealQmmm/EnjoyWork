import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
    {
        variants: {
            variant: {
                default:
                    "border-transparent bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md",
                secondary:
                    "border-transparent bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-gray-100",
                destructive:
                    "border-transparent bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-md",
                outline: "border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300",
                success:
                    "border-transparent bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-md",
                warning:
                    "border-transparent bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-md",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
);

export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> { }

function Badge({ className, variant, ...props }: BadgeProps) {
    return (
        <div className={cn(badgeVariants({ variant }), className)} {...props} />
    );
}

export { Badge, badgeVariants };
