"use client";

import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Eraser, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface DrawingCanvasProps {
    isDrawer: boolean;
    onDraw?: (data: DrawData) => void;
    onFinishDrawing?: () => void;
    drawData?: DrawData;
}

export interface DrawData {
    type: "draw" | "clear";
    x?: number;
    y?: number;
    prevX?: number;
    prevY?: number;
    color?: string;
    lineWidth?: number;
}

const COLORS = [
    "#000000", // 黑色
    "#FFFFFF", // 白色
    "#FF0000", // 红色
    "#00FF00", // 绿色
    "#0000FF", // 蓝色
    "#FFFF00", // 黄色
    "#FF00FF", // 品红
    "#00FFFF", // 青色
    "#FFA500", // 橙色
    "#800080", // 紫色
];

export function DrawingCanvas({ isDrawer, onDraw, onFinishDrawing, drawData }: DrawingCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [color, setColor] = useState("#000000");
    const [lineWidth, setLineWidth] = useState(3);
    const [lastPos, setLastPos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // 设置画布大小
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;

        // 设置背景色
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }, []);

    // 接收远程绘图数据
    useEffect(() => {
        if (!drawData || isDrawer) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        if (drawData.type === "clear") {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else if (drawData.type === "draw" && drawData.x !== undefined && drawData.y !== undefined) {
            ctx.strokeStyle = drawData.color || "#000000";
            ctx.lineWidth = drawData.lineWidth || 3;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            ctx.beginPath();
            if (drawData.prevX !== undefined && drawData.prevY !== undefined) {
                ctx.moveTo(drawData.prevX, drawData.prevY);
            } else {
                ctx.moveTo(drawData.x, drawData.y);
            }
            ctx.lineTo(drawData.x, drawData.y);
            ctx.stroke();
        }
    }, [drawData, isDrawer]);

    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!isDrawer) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        setIsDrawing(true);
        setLastPos({ x, y });
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!isDrawing || !isDrawer) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.beginPath();
        ctx.moveTo(lastPos.x, lastPos.y);
        ctx.lineTo(x, y);
        ctx.stroke();

        // 发送绘图数据
        if (onDraw) {
            onDraw({
                type: "draw",
                x,
                y,
                prevX: lastPos.x,
                prevY: lastPos.y,
                color,
                lineWidth,
            });
        }

        setLastPos({ x, y });
    };

    const stopDrawing = () => {
        setIsDrawing(false);
    };

    const clearCanvas = () => {
        if (!isDrawer) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (onDraw) {
            onDraw({ type: "clear" });
        }
    };

    const increaseLineWidth = () => {
        setLineWidth((prev) => Math.min(prev + 2, 20));
    };

    const decreaseLineWidth = () => {
        setLineWidth((prev) => Math.max(prev - 2, 1));
    };

    return (
        <div className="space-y-4">
            {/* 工具栏 */}
            {isDrawer && (
                <Card className="p-4">
                    <div className="space-y-4">
                        {/* 颜色选择器 */}
                        <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                                颜色
                            </label>
                            <div className="flex gap-2 flex-wrap">
                                {COLORS.map((c) => (
                                    <motion.button
                                        key={c}
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => setColor(c)}
                                        className={`w-8 h-8 rounded-full border-2 transition-all ${color === c
                                            ? "border-blue-500 ring-2 ring-blue-300"
                                            : "border-gray-300 dark:border-gray-600"
                                            }`}
                                        style={{ backgroundColor: c }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* 画笔大小 */}
                        <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                                画笔大小: {lineWidth}px
                            </label>
                            <div className="flex gap-2 items-center">
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={decreaseLineWidth}
                                    disabled={lineWidth <= 1}
                                >
                                    <Minus className="h-4 w-4" />
                                </Button>
                                <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-blue-500 transition-all"
                                        style={{ width: `${(lineWidth / 20) * 100}%` }}
                                    />
                                </div>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={increaseLineWidth}
                                    disabled={lineWidth >= 20}
                                >
                                    <Plus className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>

                        {/* 清除按钮 */}
                        <Button variant="destructive" onClick={clearCanvas} className="w-full">
                            <Eraser className="h-4 w-4 mr-2" />
                            清除画布
                        </Button>

                        {/* 完成绘画按钮 */}
                        {onFinishDrawing && (
                            <Button
                                variant="default"
                                onClick={onFinishDrawing}
                                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                            >
                                <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                完成绘画
                            </Button>
                        )}
                    </div>
                </Card>
            )}

            {/* 画布 */}
            <Card className="p-0 overflow-hidden">
                <canvas
                    ref={canvasRef}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    className={`w-full h-[500px] bg-white ${isDrawer ? "cursor-crosshair" : "cursor-not-allowed"
                        }`}
                />
            </Card>

            {!isDrawer && (
                <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                    等待其他玩家绘画...
                </p>
            )}
        </div>
    );
}
