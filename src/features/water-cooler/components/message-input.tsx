"use client";

import { useState, KeyboardEvent, useRef } from "react";
import { Send, Smile, Paperclip } from "lucide-react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSocket } from "../hooks/use-socket";
import { useChatStore } from "../store/chat-store";

// 动态导入表情选择器以避免 SSR 问题
const EmojiPicker = dynamic(() => import("emoji-picker-react"), { ssr: false });

export function MessageInput() {
    const [message, setMessage] = useState("");
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { sendMessage, sendFileMessage, sendTyping } = useSocket();
    const { isConnected, isTyping, users } = useChatStore();

    const handleSend = () => {
        if (message.trim()) {
            sendMessage(message);
            setMessage("");
            sendTyping(false);
            setShowEmojiPicker(false);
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

    const handleEmojiClick = (emojiData: any) => {
        setMessage((prev) => prev + emojiData.emoji);
        setShowEmojiPicker(false);
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            await sendFileMessage(file);
        } catch (error) {
            console.error("文件上传失败:", error);
            alert("文件上传失败，请重试");
        } finally {
            setUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    // 获取正在打字的用户
    const typingUsers = users.filter(user => isTyping[user.id]);

    return (
        <div className="relative border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-2 sm:p-4">
            {typingUsers.length > 0 && (
                <div className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                    {typingUsers.map(u => u.username).join(", ")} 正在输入...
                </div>
            )}

            {/* 表情选择器 - 向上弹出 */}
            {showEmojiPicker && (
                <div className="absolute bottom-full mb-2 left-4 z-50">
                    <EmojiPicker onEmojiClick={handleEmojiClick} />
                </div>
            )}

            <div className="flex gap-2">
                {/* 表情按钮 */}
                <Button
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    disabled={!isConnected}
                    size="icon"
                    variant="outline"
                >
                    <Smile className="h-4 w-4" />
                </Button>

                {/* 文件上传按钮 */}
                <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={!isConnected || uploading}
                    size="icon"
                    variant="outline"
                >
                    <Paperclip className="h-4 w-4" />
                </Button>
                <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={handleFileSelect}
                    accept="image/*,.pdf,.doc,.docx,.txt,.zip"
                />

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
