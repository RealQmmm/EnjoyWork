import * as React from "react";
import { cn } from "@/lib/utils";

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
    src?: string;
    alt?: string;
    fallback?: string;
    size?: "sm" | "md" | "lg" | "xl";
    online?: boolean;
}

const sizeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base",
    xl: "h-16 w-16 text-lg",
};

const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
    ({ className, src, alt, fallback, size = "md", online, ...props }, ref) => {
        const [imageError, setImageError] = React.useState(false);

        const displayFallback = !src || imageError;
        const fallbackText = fallback || alt?.charAt(0).toUpperCase() || "?";

        return (
            <div
                ref={ref}
                className={cn(
                    "relative inline-flex items-center justify-center rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold ring-2 ring-white dark:ring-gray-800",
                    sizeClasses[size],
                    className
                )}
                {...props}
            >
                {displayFallback ? (
                    <span>{fallbackText}</span>
                ) : (
                    <img
                        src={src}
                        alt={alt || "Avatar"}
                        className="h-full w-full object-cover"
                        onError={() => setImageError(true)}
                    />
                )}
                {online !== undefined && (
                    <span
                        className={cn(
                            "absolute bottom-0 right-0 block rounded-full ring-2 ring-white dark:ring-gray-800",
                            size === "sm" && "h-2 w-2",
                            size === "md" && "h-2.5 w-2.5",
                            size === "lg" && "h-3 w-3",
                            size === "xl" && "h-4 w-4",
                            online
                                ? "bg-green-500"
                                : "bg-gray-400 dark:bg-gray-600"
                        )}
                    />
                )}
            </div>
        );
    }
);
Avatar.displayName = "Avatar";

export { Avatar };
