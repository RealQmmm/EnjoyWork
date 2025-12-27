"use client";

import { useState, KeyboardEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSocket } from "../hooks/use-socket";
import { useChatStore } from "../store/chat-store";

export function MessageInput() {
    const [message, setMessage] = useState("");
    const { sendMessage, sendTyping } = useSocket();
    const { isConnected, isTyping, users } = useChatStore();

    const handleSend = () => {
        if (message.trim()) {
            sendMessage(message);
            setMessage("");
            sendTyping(false);
        }
    };

    const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleChange = (value: string) => {
        setMessage(value);

        // 发送打字状态
        if (value.length > 0) {
            sendTyping(true);
        } else {
            sendTyping(false);
        }
    };

    // 获取正在打字的用户
    const typingUsers = users.filter(user => isTyping[user.id]);

    return (
        <div className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
            {typingUsers.length > 0 && (
                <div className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                    {typingUsers.map(u => u.username).join(", ")} 正在输入...
                </div>
            )}
            <div className="flex gap-2">
                <Input
                    value={message}
                    onChange={(e) => handleChange(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="输入消息..."
                    disabled={!isConnected}
                    className="flex-1"
                />
                <Button
                    onClick={handleSend}
                    disabled={!isConnected || !message.trim()}
                    size="icon"
                >
                    <Send className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
