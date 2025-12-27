"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Gamepad2, ArrowLeft, Paintbrush, Plus, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { GameLobby } from "@/features/arcade/components/game-lobby";
import { GamePlay } from "@/features/arcade/components/game-play";
import { GameResult } from "@/features/arcade/components/game-result";
import { useGameSocket } from "@/features/arcade/hooks/use-game-socket";
import { useGameStore } from "@/features/arcade/store/game-store";

export default function ArcadePage() {
    const [username, setUsername] = useState("");
    const [roomIdInput, setRoomIdInput] = useState("");
    const [currentUserId, setCurrentUserId] = useState("");
    const [showJoinRoom, setShowJoinRoom] = useState(false);

    const { gameState, roomId, players, currentDrawerId, currentWord, timeLeft, round, totalRounds, messages, drawData } =
        useGameStore();
    const { createRoom, joinRoom, leaveRoom, startGame, sendDrawData, sendGuess, nextRound, finishDrawing, endGameNow } = useGameSocket();

    useEffect(() => {
        // 从 localStorage 读取用户名
        const savedUsername = localStorage.getItem("username");
        if (savedUsername) {
            setUsername(savedUsername);
        }

        // 生成用户 ID
        const userId = Date.now().toString();
        setCurrentUserId(userId);
    }, []);

    const handleCreateRoom = () => {
        if (username.trim()) {
            const player = {
                id: currentUserId,
                username: username.trim(),
                score: 0,
                isDrawer: false,
            };
            createRoom(player);
            localStorage.setItem("username", username.trim());
        }
    };

    const handleJoinRoom = () => {
        if (username.trim() && roomIdInput.trim()) {
            const player = {
                id: currentUserId,
                username: username.trim(),
                score: 0,
                isDrawer: false,
            };
            joinRoom(roomIdInput.trim(), player);
            localStorage.setItem("username", username.trim());
        }
    };

    const handleLeaveRoom = () => {
        leaveRoom();
        useGameStore.getState().resetGame();
    };

    const handleStartGame = () => {
        startGame();
    };

    const handlePlayAgain = () => {
        useGameStore.getState().resetGame();
        startGame();
    };

    const isHost = players.length > 0 && players[0].id === currentUserId;

    // 游戏大厅状态
    if (gameState === "lobby" && roomId) {
        return (
            <GameLobby
                roomId={roomId}
                players={players}
                isHost={isHost}
                onStartGame={handleStartGame}
                onLeaveRoom={handleLeaveRoom}
            />
        );
    }

    // 游戏进行状态
    if (gameState === "playing" || gameState === "round-end") {
        return (
            <GamePlay
                players={players}
                currentDrawerId={currentDrawerId || ""}
                currentWord={currentWord}
                timeLeft={timeLeft}
                round={round}
                totalRounds={totalRounds}
                messages={messages}
                currentUserId={currentUserId}
                isHost={isHost}
                onGuess={sendGuess}
                onDraw={sendDrawData}
                onFinishDrawing={finishDrawing}
                onEndGame={endGameNow}
                drawData={drawData}
            />
        );
    }

    // 游戏结束状态
    if (gameState === "game-end") {
        return (
            <GameResult
                players={players}
                onPlayAgain={handlePlayAgain}
                onBackToLobby={handleLeaveRoom}
            />
        );
    }

    // 默认：游戏选择界面
    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
            {/* Header */}
            <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link href="/">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-5 w-5" />
                            </Button>
                        </Link>
                        <div className="h-10 w-10 rounded-full bg-gradient-to-r from-pink-600 to-orange-600 flex items-center justify-center">
                            <Gamepad2 className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                                游戏厅
                            </h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                选择一个游戏开始玩
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-16">
                <div className="max-w-2xl mx-auto space-y-6">
                    {/* 用户名输入 */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-center">你画我猜</CardTitle>
                                <CardDescription className="text-center">
                                    输入你的昵称开始游戏
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Input
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="输入昵称..."
                                    className="text-center"
                                />
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* 创建房间 */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                    >
                        <Card className="hover:shadow-xl transition-shadow">
                            <CardHeader>
                                <div className="mb-4 h-16 w-16 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center mx-auto">
                                    <Plus className="h-8 w-8 text-white" />
                                </div>
                                <CardTitle className="text-center">创建房间</CardTitle>
                                <CardDescription className="text-center">
                                    创建一个新房间并邀请朋友加入
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button
                                    onClick={handleCreateRoom}
                                    disabled={!username.trim()}
                                    className="w-full"
                                    size="lg"
                                >
                                    <Plus className="h-5 w-5 mr-2" />
                                    创建房间
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* 加入房间 */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <Card className="hover:shadow-xl transition-shadow">
                            <CardHeader>
                                <div className="mb-4 h-16 w-16 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center mx-auto">
                                    <LogIn className="h-8 w-8 text-white" />
                                </div>
                                <CardTitle className="text-center">加入房间</CardTitle>
                                <CardDescription className="text-center">
                                    输入房间 ID 加入朋友的游戏
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {!showJoinRoom ? (
                                    <Button
                                        onClick={() => setShowJoinRoom(true)}
                                        disabled={!username.trim()}
                                        variant="outline"
                                        className="w-full"
                                        size="lg"
                                    >
                                        <LogIn className="h-5 w-5 mr-2" />
                                        加入房间
                                    </Button>
                                ) : (
                                    <>
                                        <Input
                                            value={roomIdInput}
                                            onChange={(e) => setRoomIdInput(e.target.value)}
                                            placeholder="输入房间 ID..."
                                            className="text-center"
                                        />
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                onClick={() => {
                                                    setShowJoinRoom(false);
                                                    setRoomIdInput("");
                                                }}
                                                className="flex-1"
                                            >
                                                取消
                                            </Button>
                                            <Button
                                                onClick={handleJoinRoom}
                                                disabled={!username.trim() || !roomIdInput.trim()}
                                                className="flex-1"
                                            >
                                                确认加入
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
