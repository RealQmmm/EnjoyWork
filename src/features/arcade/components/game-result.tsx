"use client";

import { motion } from "framer-motion";
import { Trophy, Medal, Award, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import type { Player } from "../store/game-store";

interface GameResultProps {
    players: Player[];
    onPlayAgain: () => void;
    onBackToLobby: () => void;
}

export function GameResult({ players, onPlayAgain, onBackToLobby }: GameResultProps) {
    const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
    const winner = sortedPlayers[0];

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-8">
            <div className="max-w-4xl mx-auto space-y-6">
                {/* 胜利者展示 */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <Card className="bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 text-white">
                        <CardContent className="p-8 text-center">
                            <motion.div
                                initial={{ rotate: -180, scale: 0 }}
                                animate={{ rotate: 0, scale: 1 }}
                                transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                                className="inline-block mb-4"
                            >
                                <Trophy className="h-20 w-20" />
                            </motion.div>
                            <h1 className="text-4xl font-bold mb-2">游戏结束！</h1>
                            <p className="text-xl mb-4">恭喜获胜者</p>
                            <div className="flex items-center justify-center gap-4">
                                <Avatar username={winner.username} size="lg" />
                                <div className="text-left">
                                    <p className="text-2xl font-bold">{winner.username}</p>
                                    <p className="text-lg">总分: {winner.score} 分</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* 排行榜 */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-2xl text-center">最终排名</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {sortedPlayers.map((player, index) => {
                                    const medals = [
                                        { icon: Trophy, color: "text-yellow-500", bg: "bg-yellow-100 dark:bg-yellow-900/30" },
                                        { icon: Medal, color: "text-gray-400", bg: "bg-gray-100 dark:bg-gray-800" },
                                        { icon: Award, color: "text-orange-600", bg: "bg-orange-100 dark:bg-orange-900/30" },
                                    ];
                                    const medal = medals[index];
                                    const MedalIcon = medal?.icon;

                                    return (
                                        <motion.div
                                            key={player.id}
                                            initial={{ opacity: 0, x: -50 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.3 + index * 0.1 }}
                                            className={`flex items-center gap-4 p-4 rounded-lg ${medal?.bg || "bg-gray-50 dark:bg-gray-800"
                                                }`}
                                        >
                                            {/* 排名 */}
                                            <div className="flex items-center justify-center w-12 h-12">
                                                {MedalIcon ? (
                                                    <MedalIcon className={`h-8 w-8 ${medal.color}`} />
                                                ) : (
                                                    <div className="text-2xl font-bold text-gray-500 dark:text-gray-400">
                                                        {index + 1}
                                                    </div>
                                                )}
                                            </div>

                                            {/* 玩家信息 */}
                                            <Avatar username={player.username} size="md" />
                                            <div className="flex-1">
                                                <p className="font-bold text-lg text-gray-900 dark:text-gray-100">
                                                    {player.username}
                                                </p>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    第 {index + 1} 名
                                                </p>
                                            </div>

                                            {/* 分数 */}
                                            <div className="text-right">
                                                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                                    {player.score}
                                                </p>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">分</p>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* 操作按钮 */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                    className="flex gap-4"
                >
                    <Button variant="outline" onClick={onBackToLobby} className="flex-1" size="lg">
                        <Home className="h-5 w-5 mr-2" />
                        返回大厅
                    </Button>
                    <Button onClick={onPlayAgain} className="flex-1" size="lg">
                        <Trophy className="h-5 w-5 mr-2" />
                        再玩一局
                    </Button>
                </motion.div>
            </div>
        </div>
    );
}
