"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MessageSquare, Gamepad2 } from "lucide-react";

export default function Home() {
    return (
        <main className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
            <div className="container mx-auto px-4 py-16">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center mb-16"
                >
                    <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                        EnjoyWork
                    </h1>
                    <p className="text-xl text-gray-600 dark:text-gray-300">
                        你的办公室休息空间 🎉
                    </p>
                </motion.div>

                {/* Feature Cards */}
                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {/* Water Cooler Card */}
                    <Link href="/water-cooler">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            whileHover={{ scale: 1.05, y: -10 }}
                            className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-8 shadow-xl hover:shadow-2xl transition-all cursor-pointer"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-600 opacity-10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform" />

                            <div className="relative z-10">
                                <div className="mb-4 h-16 w-16 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center">
                                    <MessageSquare className="h-8 w-8 text-white" />
                                </div>

                                <h2 className="text-3xl font-bold mb-3 text-gray-900 dark:text-gray-100">
                                    茶水间
                                </h2>

                                <p className="text-gray-600 dark:text-gray-300 mb-4">
                                    和同事们实时聊天，分享工作中的趣事和想法
                                </p>

                                <div className="flex items-center text-blue-600 dark:text-blue-400 font-semibold group-hover:translate-x-2 transition-transform">
                                    开始聊天
                                    <span className="ml-2">→</span>
                                </div>
                            </div>
                        </motion.div>
                    </Link>

                    {/* Arcade Card */}
                    <Link href="/arcade">
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.4 }}
                            whileHover={{ scale: 1.05, y: -10 }}
                            className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-8 shadow-xl hover:shadow-2xl transition-all cursor-pointer"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-pink-500 to-orange-600 opacity-10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform" />

                            <div className="relative z-10">
                                <div className="mb-4 h-16 w-16 rounded-full bg-gradient-to-r from-pink-600 to-orange-600 flex items-center justify-center">
                                    <Gamepad2 className="h-8 w-8 text-white" />
                                </div>

                                <h2 className="text-3xl font-bold mb-3 text-gray-900 dark:text-gray-100">
                                    游戏厅
                                </h2>

                                <p className="text-gray-600 dark:text-gray-300 mb-4">
                                    玩小游戏放松一下，比如你画我猜等互动游戏
                                </p>

                                <div className="flex items-center text-pink-600 dark:text-pink-400 font-semibold group-hover:translate-x-2 transition-transform">
                                    开始游戏
                                    <span className="ml-2">→</span>
                                </div>
                            </div>
                        </motion.div>
                    </Link>
                </div>
            </div>
        </main>
    );
}
