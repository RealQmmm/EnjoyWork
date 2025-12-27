"use client";

import { useEffect } from "react";
import { socket } from "@/lib/socket";
import { useGameStore, type Player, type GameMessage } from "../store/game-store";
import type { DrawData } from "../components/drawing-canvas";

export function useGameSocket() {
    const {
        setGameState,
        setRoomId,
        setPlayers,
        addPlayer,
        removePlayer,
        setCurrentDrawer,
        setWord,
        setTimeLeft,
        decrementTime,
        addMessage,
        setRound,
        setDrawData,
    } = useGameStore();

    useEffect(() => {
        // 连接到服务器
        socket.connect();

        // 房间创建成功
        socket.on("room-created", ({ roomId }: { roomId: string }) => {
            setRoomId(roomId);
            setGameState("lobby");
        });

        // 加入房间成功
        socket.on("room-joined", ({ roomId, players }: { roomId: string; players: Player[] }) => {
            setRoomId(roomId);
            setPlayers(players);
            setGameState("lobby");
        });

        // 玩家加入
        socket.on("player-joined", (player: Player) => {
            addPlayer(player);
            addMessage({
                id: Date.now().toString(),
                userId: "system",
                username: "系统",
                content: `${player.username} 加入了游戏`,
                type: "system",
            });
        });

        // 玩家离开
        socket.on("player-left", ({ playerId, username }: { playerId: string; username: string }) => {
            removePlayer(playerId);
            addMessage({
                id: Date.now().toString(),
                userId: "system",
                username: "系统",
                content: `${username} 离开了游戏`,
                type: "system",
            });
        });

        // 游戏开始
        socket.on("game-started", () => {
            setGameState("playing");
        });

        // 新回合开始
        socket.on(
            "round-started",
            ({
                round,
                drawerId,
                word,
                timeLeft,
            }: {
                round: number;
                drawerId: string;
                word: string | null;
                timeLeft: number;
            }) => {
                setRound(round);
                setCurrentDrawer(drawerId);
                setWord(word);
                setTimeLeft(timeLeft);
                setGameState("playing");
            }
        );

        // 时间更新
        socket.on("time-update", ({ timeLeft }: { timeLeft: number }) => {
            setTimeLeft(timeLeft);
        });

        // 接收绘图数据
        socket.on("draw-data", (data: DrawData) => {
            console.log("[draw-data] Received:", data);
            setDrawData(data);
        });

        // 接收猜词
        socket.on(
            "guess-received",
            ({ userId, username, guess, isCorrect }: { userId: string; username: string; guess: string; isCorrect: boolean }) => {
                addMessage({
                    id: Date.now().toString(),
                    userId,
                    username,
                    content: isCorrect ? `猜对了！答案是：${guess}` : guess,
                    type: isCorrect ? "system" : "guess",
                    isCorrect,
                });
            }
        );

        // 回合结束
        socket.on("round-ended", ({ players }: { players: Player[] }) => {
            setPlayers(players);
            setGameState("round-end");
        });

        // 游戏结束
        socket.on("game-ended", ({ players }: { players: Player[] }) => {
            setPlayers(players);
            setGameState("game-end");
        });

        // 玩家分数更新
        socket.on("score-updated", ({ players }: { players: Player[] }) => {
            setPlayers(players);
        });

        // 清理函数
        return () => {
            socket.off("room-created");
            socket.off("room-joined");
            socket.off("player-joined");
            socket.off("player-left");
            socket.off("game-started");
            socket.off("round-started");
            socket.off("time-update");
            socket.off("draw-data");
            socket.off("guess-received");
            socket.off("round-ended");
            socket.off("game-ended");
            socket.off("score-updated");
        };
    }, [
        setGameState,
        setRoomId,
        setPlayers,
        addPlayer,
        removePlayer,
        setCurrentDrawer,
        setWord,
        setTimeLeft,
        decrementTime,
        addMessage,
        setDrawData,
        setRound,
    ]);

    // 创建房间
    const createRoom = (player: Player) => {
        socket.emit("create-room", player);
    };

    // 加入房间
    const joinRoom = (roomId: string, player: Player) => {
        socket.emit("join-room", { roomId, player });
    };

    // 离开房间
    const leaveRoom = () => {
        socket.emit("leave-room");
    };

    // 开始游戏
    const startGame = () => {
        socket.emit("start-game");
    };

    // 发送绘图数据
    const sendDrawData = (data: DrawData) => {
        socket.emit("draw", data);
    };

    // 发送猜词
    const sendGuess = (guess: string) => {
        socket.emit("guess", guess);
    };

    // 继续下一回合
    const nextRound = () => {
        socket.emit("next-round");
    };

    // 完成绘画
    const finishDrawing = () => {
        socket.emit("finish-drawing");
    };

    // 房主结束游戏
    const endGameNow = () => {
        socket.emit("end-game");
    };

    return {
        createRoom,
        joinRoom,
        leaveRoom,
        startGame,
        sendDrawData,
        sendGuess,
        nextRound,
        finishDrawing,
        endGameNow,
    };
}
