"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Gamepad2, ArrowLeft, Paintbrush } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ArcadePage() {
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
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
                    {/* Sketch & Guess Game Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Card className="hover:shadow-2xl transition-shadow cursor-pointer">
                            <CardHeader>
                                <div className="mb-4 h-16 w-16 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center mx-auto">
                                    <Paintbrush className="h-8 w-8 text-white" />
                                </div>
                                <CardTitle className="text-center">你画我猜</CardTitle>
                                <CardDescription className="text-center">
                                    和朋友一起玩经典的绘画猜词游戏
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button className="w-full" disabled>
                                    即将推出
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* More games coming soon */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                    >
                        <Card className="border-dashed opacity-50">
                            <CardHeader>
                                <div className="mb-4 h-16 w-16 rounded-full bg-gray-300 dark:bg-gray-700 flex items-center justify-center mx-auto">
                                    <Gamepad2 className="h-8 w-8 text-gray-500" />
                                </div>
                                <CardTitle className="text-center">更多游戏</CardTitle>
                                <CardDescription className="text-center">
                                    敬请期待...
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <Card className="border-dashed opacity-50">
                            <CardHeader>
                                <div className="mb-4 h-16 w-16 rounded-full bg-gray-300 dark:bg-gray-700 flex items-center justify-center mx-auto">
                                    <Gamepad2 className="h-8 w-8 text-gray-500" />
                                </div>
                                <CardTitle className="text-center">更多游戏</CardTitle>
                                <CardDescription className="text-center">
                                    敬请期待...
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
