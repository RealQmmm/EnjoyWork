"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MessageSquare, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageList } from "@/features/water-cooler/components/message-list";
import { MessageInput } from "@/features/water-cooler/components/message-input";
import { UserList } from "@/features/water-cooler/components/user-list";
import { useSocket } from "@/features/water-cooler/hooks/use-socket";
import { useChatStore } from "@/features/water-cooler/store/chat-store";

export default function WaterCoolerPage() {
    const [username, setUsername] = useState("");
    const [hasJoined, setHasJoined] = useState(false);
    const { joinChat } = useSocket();
    const { setCurrentUser } = useChatStore();

    useEffect(() => {
        // 从 localStorage 读取用户名
        const savedUsername = localStorage.getItem("username");
        if (savedUsername) {
            setUsername(savedUsername);
        }
    }, []);

    const handleJoin = () => {
        if (username.trim()) {
            const user = {
                id: Date.now().toString(),
                username: username.trim(),
                online: true,
            };

            setCurrentUser(user);
            joinChat(user);
            setHasJoined(true);

            // 保存用户名到 localStorage
            localStorage.setItem("username", username.trim());
        }
    };

    if (!hasJoined) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                >
                    <Card className="w-full max-w-md">
                        <CardHeader className="text-center">
                            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center">
                                <MessageSquare className="h-8 w-8 text-white" />
                            </div>
                            <CardTitle className="text-2xl">欢迎来到茶水间</CardTitle>
                            <CardDescription>
                                输入你的昵称开始聊天
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Input
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                onKeyPress={(e) => e.key === "Enter" && handleJoin()}
                                placeholder="输入昵称..."
                                className="text-center"
                            />
                            <Button
                                onClick={handleJoin}
                                disabled={!username.trim()}
                                className="w-full"
                                size="lg"
                            >
                                加入聊天
                            </Button>
                            <Link href="/">
                                <Button variant="ghost" className="w-full">
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    返回首页
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-gray-100 dark:bg-gray-950">
            {/* Header */}
            <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link href="/">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-5 w-5" />
                            </Button>
                        </Link>
                        <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center">
                            <MessageSquare className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                                茶水间
                            </h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                和同事们聊聊天
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden">
                {/* Messages Area */}
                <div className="flex-1 flex flex-col">
                    <MessageList />
                    <MessageInput />
                </div>

                {/* User List Sidebar */}
                <UserList />
            </div>
        </div>
    );
}
