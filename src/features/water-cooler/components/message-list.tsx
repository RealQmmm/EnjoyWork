"use client";

import { useEffect, useRef } from "react";
import { useChatStore } from "../store/chat-store";
import { MessageItem } from "./message-item";
import { Loader2 } from "lucide-react";

export function MessageList() {
    const { messages, currentUser, isConnected } = useChatStore();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // 自动滚动到最新消息
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    if (!isConnected) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-2" />
                    <p className="text-gray-500 dark:text-gray-400">连接中...</p>
                </div>
            </div>
        );
    }

    if (messages.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-500 dark:text-gray-400 text-lg">
                        还没有消息，开始聊天吧！
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 overflow-y-auto px-4 py-6">
            {messages.map((message) => (
                <MessageItem
                    key={message.id}
                    message={message}
                    isOwn={message.userId === currentUser?.id}
                />
            ))}
            <div ref={messagesEndRef} />
        </div>
    );
}
