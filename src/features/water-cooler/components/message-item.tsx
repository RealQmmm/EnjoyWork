"use client";

import { motion } from "framer-motion";
import { FileText, Download } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { type Message } from "../store/chat-store";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface MessageItemProps {
    message: Message;
    isOwn: boolean;
}

export function MessageItem({ message, isOwn }: MessageItemProps) {
    const formattedTime = new Date(message.timestamp).toLocaleTimeString("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
    });

    const formatFileSize = (bytes?: number) => {
        if (!bytes) return '';
        const kb = bytes / 1024;
        if (kb < 1024) return `${kb.toFixed(1)} KB`;
        return `${(kb / 1024).toFixed(1)} MB`;
    };

    const renderMessageContent = () => {
        // 图片消息
        if (message.type === 'image' && message.fileUrl) {
            return (
                <div className="space-y-2">
                    <div className="relative w-full max-w-xs sm:max-w-sm md:max-w-md rounded-lg overflow-hidden">
                        <img
                            src={message.fileUrl}
                            alt={message.fileName || '图片'}
                            className="w-full h-auto object-contain max-h-96"
                        />
                    </div>
                    {message.content && (
                        <p className="text-sm whitespace-pre-wrap break-words">
                            {message.content}
                        </p>
                    )}
                </div>
            );
        }

        // 文件消息
        if (message.type === 'file' && message.fileUrl) {
            return (
                <div className="space-y-2">
                    <a
                        href={message.fileUrl}
                        download={message.fileName}
                        className="flex items-center gap-3 p-3 bg-white/10 dark:bg-black/10 rounded-lg hover:bg-white/20 dark:hover:bg-black/20 transition-colors"
                    >
                        <FileText className="h-8 w-8 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                                {message.fileName}
                            </p>
                            <p className="text-xs opacity-75">
                                {formatFileSize(message.fileSize)}
                            </p>
                        </div>
                        <Download className="h-5 w-5 flex-shrink-0" />
                    </a>
                    {message.content && (
                        <p className="text-sm whitespace-pre-wrap break-words">
                            {message.content}
                        </p>
                    )}
                </div>
            );
        }

        // 文本消息
        return (
            <p className="text-sm whitespace-pre-wrap break-words">
                {message.content}
            </p>
        );
    };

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
                    {renderMessageContent()}
                </div>
            </div>
        </motion.div>
    );
}
