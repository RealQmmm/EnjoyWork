"use client";

import { useEffect, useRef } from "react";
import { socket } from "@/lib/socket";
import { useChatStore, type Message, type User } from "../store/chat-store";

export function useSocket() {
    const {
        addMessage,
        setMessages,
        addUser,
        removeUser,
        setUsers,
        setConnected,
        setUserTyping,
        currentUser,
    } = useChatStore();

    const typingTimeoutRef = useRef<NodeJS.Timeout>();

    useEffect(() => {
        // 连接到服务器
        socket.connect();

        // 监听连接事件
        socket.on("connect", () => {
            console.log("Connected to server");
            setConnected(true);
        });

        socket.on("disconnect", () => {
            console.log("Disconnected from server");
            setConnected(false);
        });

        // 监听消息事件
        socket.on("message", (message: Message) => {
            addMessage(message);
        });

        // 监听历史消息
        socket.on("history-messages", (messages: Message[]) => {
            setMessages(messages);
        });

        // 监听用户加入事件
        socket.on("user-joined", (user: User) => {
            addUser(user);
        });

        // 监听用户离开事件
        socket.on("user-left", (userId: string) => {
            removeUser(userId);
        });

        // 监听用户列表更新
        socket.on("users-list", (users: User[]) => {
            setUsers(users);
        });

        // 监听打字状态
        socket.on("user-typing", ({ userId, typing }: { userId: string; typing: boolean }) => {
            setUserTyping(userId, typing);
        });

        // 清理函数
        return () => {
            socket.off("connect");
            socket.off("disconnect");
            socket.off("message");
            socket.off("history-messages");
            socket.off("user-joined");
            socket.off("user-left");
            socket.off("users-list");
            socket.off("user-typing");
            socket.disconnect();
        };
    }, [addMessage, setMessages, addUser, removeUser, setUsers, setConnected, setUserTyping]);

    // 发送消息
    const sendMessage = (content: string) => {
        if (!currentUser || !content.trim()) return;

        const message: Message = {
            id: Date.now().toString(),
            userId: currentUser.id,
            username: currentUser.username,
            content: content.trim(),
            type: 'text',
            timestamp: Date.now(),
            avatar: currentUser.avatar,
        };

        socket.emit("send-message", message);
    };

    // 发送文件消息
    const sendFileMessage = async (file: File) => {
        if (!currentUser) return;

        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('文件上传失败');
            }

            const data = await response.json();

            const message: Message = {
                id: Date.now().toString(),
                userId: currentUser.id,
                username: currentUser.username,
                content: `分享了文件: ${data.filename}`,
                type: file.type.startsWith('image/') ? 'image' : 'file',
                fileUrl: data.url,
                fileName: data.filename,
                fileSize: data.size,
                timestamp: Date.now(),
                avatar: currentUser.avatar,
            };

            socket.emit("send-message", message);
        } catch (error) {
            console.error('文件上传失败:', error);
            throw error;
        }
    };

    // 发送打字状态
    const sendTyping = (typing: boolean) => {
        if (!currentUser) return;

        if (typing) {
            socket.emit("typing", { userId: currentUser.id, typing: true });

            // 清除之前的超时
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }

            // 3秒后自动停止打字状态
            typingTimeoutRef.current = setTimeout(() => {
                socket.emit("typing", { userId: currentUser.id, typing: false });
            }, 3000);
        } else {
            socket.emit("typing", { userId: currentUser.id, typing: false });
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        }
    };

    // 加入聊天室
    const joinChat = (user: User) => {
        socket.emit("join", user);
    };

    return {
        sendMessage,
        sendFileMessage,
        sendTyping,
        joinChat,
    };
}
