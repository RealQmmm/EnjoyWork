"use client";

import { motion } from "framer-motion";
import { Avatar } from "@/components/ui/avatar";
import { type Message } from "../store/chat-store";
import { cn } from "@/lib/utils";

interface MessageItemProps {
    message: Message;
    isOwn: boolean;
}

export function MessageItem({ message, isOwn }: MessageItemProps) {
    const formattedTime = new Date(message.timestamp).toLocaleTimeString("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
    });

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={cn(
                "flex gap-3 mb-4",
                isOwn && "flex-row-reverse"
            )}
        >
            <Avatar
                src={message.avatar}
                alt={message.username}
                fallback={message.username}
                size="md"
            />
            <div className={cn("flex flex-col max-w-[70%]", isOwn && "items-end")}>
                <div className="flex items-center gap-2 mb-1">
                    <span className={cn(
                        "text-sm font-medium text-gray-700 dark:text-gray-300",
                        isOwn && "order-2"
                    )}>
                        {message.username}
                    </span>
                    <span className={cn(
                        "text-xs text-gray-500 dark:text-gray-400",
                        isOwn && "order-1"
                    )}>
                        {formattedTime}
                    </span>
                </div>
                <div
                    className={cn(
                        "px-4 py-2 rounded-2xl shadow-md",
                        isOwn
                            ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-br-sm"
                            : "bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-sm"
                    )}
                >
                    <p className="text-sm whitespace-pre-wrap break-words">
                        {message.content}
                    </p>
                </div>
            </div>
        </motion.div>
    );
}
