"use client";

import { motion } from "framer-motion";
import { Users } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useChatStore } from "../store/chat-store";

export function UserList() {
    const { users } = useChatStore();
    const onlineUsers = users.filter(user => user.online);

    return (
        <div className="w-64 border-l border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 p-4">
            <div className="flex items-center gap-2 mb-4">
                <Users className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                    在线用户
                </h3>
                <Badge variant="secondary" className="ml-auto">
                    {onlineUsers.length}
                </Badge>
            </div>
            <div className="space-y-2">
                {users.map((user, index) => (
                    <motion.div
                        key={user.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                        <Avatar
                            src={user.avatar}
                            alt={user.username}
                            fallback={user.username}
                            size="sm"
                            online={user.online}
                        />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                {user.username}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                {user.online ? "在线" : "离线"}
                            </p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
