"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Play, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import type { Player } from "../store/game-store";

interface GameLobbyProps {
    roomId: string;
    players: Player[];
    isHost: boolean;
    onStartGame: () => void;
    onLeaveRoom: () => void;
}

export function GameLobby({ roomId, players, isHost, onStartGame, onLeaveRoom }: GameLobbyProps) {
    const [copied, setCopied] = useState(false);

    const copyRoomId = () => {
        navigator.clipboard.writeText(roomId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-8">
            <div className="max-w-4xl mx-auto space-y-6">
                {/* 房间信息 */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-center text-2xl">游戏大厅</CardTitle>
                            <CardDescription className="text-center">
                                等待玩家加入...
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* 房间 ID */}
                            <div className="flex items-center gap-2">
                                <Input value={roomId} readOnly className="flex-1" />
                                <Button variant="outline" size="icon" onClick={copyRoomId}>
                                    {copied ? (
                                        <Check className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <Copy className="h-4 w-4" />
                                    )}
                                </Button>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                                分享房间 ID 给朋友加入游戏
                            </p>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* 玩家列表 */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                >
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="h-5 w-5" />
                                    玩家 ({players.length}/8)
                                </CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-3">
                                {players.map((player, index) => (
                                    <motion.div
                                        key={player.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.3, delay: index * 0.1 }}
                                        className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800"
                                    >
                                        <Avatar username={player.username} size="md" />
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900 dark:text-gray-100">
                                                {player.username}
                                            </p>
                                            {index === 0 && (
                                                <Badge variant="default" className="mt-1">
                                                    房主
                                                </Badge>
                                            )}
                                        </div>
                                        <div className="text-sm text-gray-500 dark:text-gray-400">
                                            准备就绪
                                        </div>
                                    </motion.div>
                                ))}

                                {/* 空位 */}
                                {Array.from({ length: Math.max(0, 2 - players.length) }).map((_, i) => (
                                    <div
                                        key={`empty-${i}`}
                                        className="flex items-center gap-3 p-3 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700" />
                                        <p className="text-gray-400 dark:text-gray-600">等待玩家加入...</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* 游戏规则 */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <Card>
                        <CardHeader>
                            <CardTitle>游戏规则</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                                <li>• 每轮游戏会随机选择一名玩家作为画家</li>
                                <li>• 画家需要根据给定的词语进行绘画</li>
                                <li>• 其他玩家通过观看绘画来猜测词语</li>
                                <li>• 猜对的玩家和画家都会获得分数</li>
                                <li>• 每轮时间限制为 60 秒</li>
                                <li>• 游戏共进行 3 轮，最高分者获胜</li>
                            </ul>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* 操作按钮 */}
                <div className="flex gap-4">
                    <Button variant="outline" onClick={onLeaveRoom} className="flex-1">
                        离开房间
                    </Button>
                    {isHost && (
                        <Button
                            onClick={onStartGame}
                            disabled={players.length < 2}
                            className="flex-1"
                            size="lg"
                        >
                            <Play className="h-5 w-5 mr-2" />
                            开始游戏
                        </Button>
                    )}
                </div>

                {isHost && players.length < 2 && (
                    <p className="text-center text-sm text-amber-600 dark:text-amber-400">
                        至少需要 2 名玩家才能开始游戏
                    </p>
                )}
            </div>
        </div>
    );
}
