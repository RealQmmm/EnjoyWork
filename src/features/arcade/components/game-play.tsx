"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Trophy, Paintbrush } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DrawingCanvas, type DrawData } from "./drawing-canvas";
import type { Player, GameMessage } from "../store/game-store";

interface GamePlayProps {
    players: Player[];
    currentDrawerId: string;
    currentWord: string | null;
    timeLeft: number;
    round: number;
    totalRounds: number;
    messages: GameMessage[];
    currentUserId: string;
    isHost: boolean;
    onGuess: (guess: string) => void;
    onDraw: (data: DrawData) => void;
    onFinishDrawing?: () => void;
    onEndGame?: () => void;
    drawData?: DrawData;
}

export function GamePlay({
    players,
    currentDrawerId,
    currentWord,
    timeLeft,
    round,
    totalRounds,
    messages,
    currentUserId,
    isHost,
    onGuess,
    onDraw,
    onFinishDrawing,
    onEndGame,
    drawData,
}: GamePlayProps) {
    const [guess, setGuess] = useState("");
    const isDrawer = currentUserId === currentDrawerId;
    const currentDrawer = players.find((p) => p.id === currentDrawerId);

    const handleGuess = () => {
        if (guess.trim()) {
            onGuess(guess.trim());
            setGuess("");
        }
    };

    // 计算时间进度百分比
    const timeProgress = (timeLeft / 60) * 100;

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
            <div className="max-w-7xl mx-auto">
                {/* 顶部信息栏 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    {/* 回合信息 */}
                    <Card>
                        <CardContent className="p-4 flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center">
                                <Trophy className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">回合</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                    {round} / {totalRounds}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 当前画家 */}
                    <Card>
                        <CardContent className="p-4 flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center">
                                <Paintbrush className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">画家</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                    {currentDrawer?.username || "未知"}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 倒计时 */}
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-orange-600 to-red-600 flex items-center justify-center">
                                    <Clock className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">剩余时间</p>
                                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                        {timeLeft}s
                                    </p>
                                </div>
                            </div>
                            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                <motion.div
                                    className="h-full bg-gradient-to-r from-green-500 to-blue-500"
                                    initial={{ width: "100%" }}
                                    animate={{ width: `${timeProgress}%` }}
                                    transition={{ duration: 0.5 }}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* 房主结束游戏按钮 */}
                {isHost && onEndGame && (
                    <div className="mb-4">
                        <Button
                            onClick={onEndGame}
                            variant="destructive"
                            className="w-full"
                        >
                            <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            结束游戏
                        </Button>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                    {/* 左侧：玩家列表 */}
                    <div className="lg:col-span-1">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">玩家</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {players
                                        .sort((a, b) => b.score - a.score)
                                        .map((player, index) => (
                                            <motion.div
                                                key={player.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className={`flex items-center gap-3 p-2 rounded-lg ${player.id === currentDrawerId
                                                    ? "bg-purple-100 dark:bg-purple-900/30"
                                                    : "bg-gray-50 dark:bg-gray-800"
                                                    }`}
                                            >
                                                <Avatar username={player.username} size="sm" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
                                                        {player.username}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        {player.score} 分
                                                    </p>
                                                </div>
                                                {player.id === currentDrawerId && (
                                                    <Badge variant="default" className="text-xs">
                                                        画家
                                                    </Badge>
                                                )}
                                            </motion.div>
                                        ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* 中间：画布 */}
                    <div className="lg:col-span-2">
                        {/* 词语提示 */}
                        {isDrawer && currentWord && (
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mb-4"
                            >
                                <Card className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                                    <CardContent className="p-4 text-center">
                                        <p className="text-sm mb-1">你要画的词语是：</p>
                                        <p className="text-2xl font-bold">{currentWord}</p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        )}

                        {!isDrawer && (
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mb-4"
                            >
                                <Card>
                                    <CardContent className="p-4 text-center">
                                        <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                            猜猜画的是什么？
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                            {currentWord ? `${currentWord.length} 个字` : ""}
                                        </p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        )}

                        <DrawingCanvas isDrawer={isDrawer} onDraw={onDraw} onFinishDrawing={isDrawer ? onFinishDrawing : undefined} drawData={drawData} />
                    </div>

                    {/* 右侧：聊天/猜词区域 */}
                    <div className="lg:col-span-1">
                        <Card className="h-full flex flex-col">
                            <CardHeader>
                                <CardTitle className="text-lg">
                                    {isDrawer ? "聊天" : "猜词"}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex-1 flex flex-col">
                                {/* 消息列表 */}
                                <div className="flex-1 overflow-y-auto mb-4 space-y-2 max-h-[400px]">
                                    <AnimatePresence>
                                        {messages.map((msg) => (
                                            <motion.div
                                                key={msg.id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0 }}
                                                className={`p-2 rounded-lg text-sm ${msg.type === "system"
                                                    ? "bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100"
                                                    : msg.isCorrect
                                                        ? "bg-green-100 dark:bg-green-900/30 text-green-900 dark:text-green-100"
                                                        : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                                                    }`}
                                            >
                                                <span className="font-medium">{msg.username}: </span>
                                                <span>{msg.content}</span>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>

                                {/* 输入框 */}
                                {!isDrawer && (
                                    <div className="flex gap-2">
                                        <Input
                                            value={guess}
                                            onChange={(e) => setGuess(e.target.value)}
                                            onKeyPress={(e) => e.key === "Enter" && handleGuess()}
                                            placeholder="输入你的答案..."
                                            className="flex-1"
                                        />
                                        <Button onClick={handleGuess} disabled={!guess.trim()}>
                                            发送
                                        </Button>
                                    </div>
                                )}
                                {isDrawer && (
                                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                                        画家不能猜词
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
