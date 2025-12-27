const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server } = require("socket.io");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { messageOps } = require("./lib/database");

const dev = process.env.NODE_ENV !== "production";
// 从环境变量读取配置，适配 Docker 部署
const hostname = process.env.HOSTNAME || "0.0.0.0";
const port = parseInt(process.env.PORT || "3000", 10);

// 确保上传目录存在
const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// 配置文件上传
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB 限制
    },
    fileFilter: (req, file, cb) => {
        // 允许的文件类型
        const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt|zip/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('不支持的文件类型'));
        }
    }
});

// when using middleware `hostname` and `port` must be provided below
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
    const httpServer = createServer(async (req, res) => {
        try {
            // Be sure to pass `true` as the second argument to `url.parse`.
            // This tells it to parse the query portion of the URL.
            const parsedUrl = parse(req.url, true);
            const { pathname, query } = parsedUrl;

            // 文件上传路由
            if (pathname === "/api/upload" && req.method === "POST") {
                upload.single('file')(req, res, (err) => {
                    if (err) {
                        res.statusCode = 400;
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ error: err.message }));
                        return;
                    }

                    if (!req.file) {
                        res.statusCode = 400;
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ error: '没有文件上传' }));
                        return;
                    }

                    const fileUrl = `/uploads/${req.file.filename}`;
                    res.statusCode = 200;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({
                        url: fileUrl,
                        filename: req.file.originalname,
                        size: req.file.size
                    }));
                });
                return;
            }

            if (pathname === "/a") {
                await app.render(req, res, "/a", query);
            } else if (pathname === "/b") {
                await app.render(req, res, "/b", query);
            } else {
                await handle(req, res, parsedUrl);
            }
        } catch (err) {
            console.error("Error occurred handling", req.url, err);
            res.statusCode = 500;
            res.end("internal server error");
        }
    });

    const io = new Server(httpServer, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    // 存储在线用户
    const users = new Map();

    // 存储游戏房间
    const gameRooms = new Map();

    // 词库
    const wordList = [
        "太阳", "月亮", "星星", "云朵", "雨伞",
        "房子", "汽车", "飞机", "火车", "自行车",
        "猫咪", "小狗", "兔子", "大象", "长颈鹿",
        "苹果", "香蕉", "西瓜", "草莓", "葡萄",
        "足球", "篮球", "乒乓球", "羽毛球", "网球",
        "书本", "铅笔", "橡皮", "尺子", "剪刀",
        "花朵", "树木", "草地", "山峰", "河流",
        "笑脸", "爱心", "星星", "彩虹", "蝴蝶"
    ];

    io.on("connection", (socket) => {
        console.log("Client connected", socket.id);

        // ========== 聊天室功能 ==========

        // 用户加入聊天室
        socket.on("join", (user) => {
            users.set(socket.id, { ...user, socketId: socket.id });

            // 通知其他用户有新用户加入
            socket.broadcast.emit("user-joined", user);

            // 发送当前在线用户列表给新用户
            const usersList = Array.from(users.values());
            socket.emit("users-list", usersList);

            // 发送历史消息给新用户
            try {
                const historyMessages = messageOps.getRecent(100);
                socket.emit("history-messages", historyMessages);
            } catch (error) {
                console.error("Failed to load history messages:", error);
            }

            console.log(`User ${user.username} joined`);
        });

        // 接收并广播消息
        socket.on("send-message", (message) => {
            // 保存消息到数据库
            try {
                messageOps.save(message);
            } catch (error) {
                console.error("Failed to save message:", error);
            }

            io.emit("message", message);
            console.log(`Message from ${message.username}: ${message.content}`);
        });

        // 打字状态
        socket.on("typing", ({ userId, typing }) => {
            socket.broadcast.emit("user-typing", { userId, typing });
        });

        // ========== 游戏功能 ==========

        // 创建游戏房间
        socket.on("create-room", (player) => {
            const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
            const room = {
                id: roomId,
                players: [{ ...player, socketId: socket.id }],
                gameState: "lobby",
                currentRound: 0,
                totalRounds: 3,
                currentDrawerId: null,
                currentWord: null,
                timeLeft: 60,
                timer: null,
            };

            gameRooms.set(roomId, room);
            socket.join(roomId);
            socket.roomId = roomId;

            socket.emit("room-created", { roomId });
            console.log(`Room ${roomId} created by ${player.username}`);
        });

        // 加入游戏房间
        socket.on("join-room", ({ roomId, player }) => {
            const room = gameRooms.get(roomId);

            if (!room) {
                socket.emit("error", { message: "房间不存在" });
                return;
            }

            if (room.players.length >= 8) {
                socket.emit("error", { message: "房间已满" });
                return;
            }

            room.players.push({ ...player, socketId: socket.id });
            socket.join(roomId);
            socket.roomId = roomId;

            // 只向加入的玩家发送完整玩家列表
            socket.emit("room-joined", { roomId, players: room.players });
            // 向房间内其他玩家通知新玩家加入
            socket.broadcast.to(roomId).emit("player-joined", { ...player, socketId: socket.id });

            console.log(`Player ${player.username} joined room ${roomId}`);
        });

        // 离开游戏房间
        socket.on("leave-room", () => {
            const roomId = socket.roomId;
            if (!roomId) return;

            const room = gameRooms.get(roomId);
            if (!room) return;

            const playerIndex = room.players.findIndex(p => p.socketId === socket.id);
            if (playerIndex !== -1) {
                const player = room.players[playerIndex];
                room.players.splice(playerIndex, 1);

                socket.leave(roomId);
                delete socket.roomId;

                // 通知其他玩家
                socket.broadcast.to(roomId).emit("player-left", {
                    playerId: player.id,
                    username: player.username
                });

                // 如果房间为空，删除房间
                if (room.players.length === 0) {
                    if (room.timer) clearInterval(room.timer);
                    gameRooms.delete(roomId);
                    console.log(`Room ${roomId} deleted`);
                } else if (room.gameState === "playing") {
                    // 如果游戏进行中，画家离开则结束当前回合
                    if (player.id === room.currentDrawerId) {
                        if (room.timer) clearInterval(room.timer);
                        setTimeout(() => startRound(roomId), 1000);
                    }
                }

                console.log(`Player ${player.username} left room ${roomId}`);
            }
        });

        // 开始游戏
        socket.on("start-game", () => {
            const roomId = socket.roomId;
            if (!roomId) return;

            const room = gameRooms.get(roomId);
            if (!room || room.players.length < 2) return;

            room.gameState = "playing";
            room.currentRound = 0;

            // 重置所有玩家分数
            room.players.forEach(p => p.score = 0);

            io.to(roomId).emit("game-started");

            // 开始第一回合
            setTimeout(() => startRound(roomId), 1000);

            console.log(`Game started in room ${roomId}`);
        });

        // 开始新回合
        function startRound(roomId) {
            const room = gameRooms.get(roomId);
            if (!room) return;

            room.currentRound++;

            if (room.currentRound > room.totalRounds) {
                endGame(roomId);
                return;
            }

            // 选择画家（轮流）
            const drawerIndex = (room.currentRound - 1) % room.players.length;
            const drawer = room.players[drawerIndex];
            room.currentDrawerId = drawer.id;

            // 随机选择词语
            room.currentWord = wordList[Math.floor(Math.random() * wordList.length)];

            // 重置时间
            room.timeLeft = 60;

            // 标记谁是画家
            room.players.forEach(p => {
                p.isDrawer = p.id === drawer.id;
            });

            // 通知所有玩家回合开始
            room.players.forEach(p => {
                const playerSocket = io.sockets.sockets.get(p.socketId);
                if (playerSocket) {
                    playerSocket.emit("round-started", {
                        round: room.currentRound,
                        drawerId: drawer.id,
                        word: p.id === drawer.id ? room.currentWord : null,
                        timeLeft: room.timeLeft,
                    });
                }
            });

            // 开始倒计时
            if (room.timer) clearInterval(room.timer);
            room.timer = setInterval(() => {
                room.timeLeft--;
                io.to(roomId).emit("time-update", { timeLeft: room.timeLeft });

                if (room.timeLeft <= 0) {
                    clearInterval(room.timer);
                    endRound(roomId);
                }
            }, 1000);

            console.log(`Round ${room.currentRound} started in room ${roomId}, drawer: ${drawer.username}, word: ${room.currentWord}`);
        }

        // 结束回合
        function endRound(roomId) {
            const room = gameRooms.get(roomId);
            if (!room) return;

            if (room.timer) {
                clearInterval(room.timer);
                room.timer = null;
            }

            room.gameState = "round-end";

            io.to(roomId).emit("round-ended", { players: room.players });

            console.log(`Round ${room.currentRound} ended in room ${roomId}`);

            // 3秒后开始下一回合
            setTimeout(() => {
                if (room.currentRound < room.totalRounds) {
                    startRound(roomId);
                } else {
                    endGame(roomId);
                }
            }, 3000);
        }

        // 结束游戏
        function endGame(roomId) {
            const room = gameRooms.get(roomId);
            if (!room) return;

            room.gameState = "game-end";

            // 按分数排序
            const sortedPlayers = [...room.players].sort((a, b) => b.score - a.score);

            io.to(roomId).emit("game-ended", { players: sortedPlayers });

            console.log(`Game ended in room ${roomId}`);
        }

        // 下一回合（手动触发）
        socket.on("next-round", () => {
            const roomId = socket.roomId;
            if (!roomId) return;

            startRound(roomId);
        });

        // 接收绘图数据
        socket.on("draw", (data) => {
            const roomId = socket.roomId;
            if (!roomId) return;

            // 广播给房间内其他玩家
            socket.broadcast.to(roomId).emit("draw-data", data);
        });

        // 完成绘画（画家提前确认完成）
        socket.on("finish-drawing", () => {
            const roomId = socket.roomId;
            console.log(`[finish-drawing] Received from socket ${socket.id}, roomId: ${roomId}`);

            if (!roomId) {
                console.log(`[finish-drawing] No roomId found`);
                return;
            }

            const room = gameRooms.get(roomId);
            if (!room) {
                console.log(`[finish-drawing] Room ${roomId} not found`);
                return;
            }

            if (room.gameState !== "playing") {
                console.log(`[finish-drawing] Room ${roomId} not in playing state, current: ${room.gameState}`);
                return;
            }

            // 验证是否是当前画家
            const player = room.players.find(p => p.socketId === socket.id);
            if (!player) {
                console.log(`[finish-drawing] Player not found in room`);
                return;
            }

            if (player.id !== room.currentDrawerId) {
                console.log(`[finish-drawing] Player ${player.username} is not the drawer`);
                return;
            }

            console.log(`[finish-drawing] Player ${player.username} finished drawing in room ${roomId}, calling endRound`);

            // 立即结束当前回合
            endRound(roomId);
        });

        // 房主结束游戏
        socket.on("end-game", () => {
            const roomId = socket.roomId;
            if (!roomId) return;

            const room = gameRooms.get(roomId);
            if (!room) return;

            // 验证是否是房主（第一个玩家）
            const player = room.players.find(p => p.socketId === socket.id);
            if (!player || room.players[0].id !== player.id) {
                console.log(`Player ${player?.username} is not the host, cannot end game`);
                return;
            }

            console.log(`Host ${player.username} ended the game in room ${roomId}`);

            // 清除计时器
            if (room.timer) {
                clearInterval(room.timer);
                room.timer = null;
            }

            // 直接结束游戏
            endGame(roomId);
        });

        // 接收猜词
        socket.on("guess", (guess) => {
            const roomId = socket.roomId;
            if (!roomId) return;

            const room = gameRooms.get(roomId);
            if (!room || room.gameState !== "playing") return;

            const player = room.players.find(p => p.socketId === socket.id);
            if (!player || player.id === room.currentDrawerId) return;

            const isCorrect = guess.toLowerCase() === room.currentWord.toLowerCase();

            if (isCorrect) {
                // 猜对了，加分
                player.score += 10;
                const drawer = room.players.find(p => p.id === room.currentDrawerId);
                if (drawer) {
                    drawer.score += 5;
                }

                // 通知所有玩家
                io.to(roomId).emit("guess-received", {
                    userId: player.id,
                    username: player.username,
                    guess,
                    isCorrect: true,
                });

                io.to(roomId).emit("score-updated", { players: room.players });

                console.log(`Player ${player.username} guessed correctly: ${guess}`);
            } else {
                // 猜错了
                io.to(roomId).emit("guess-received", {
                    userId: player.id,
                    username: player.username,
                    guess,
                    isCorrect: false,
                });
            }
        });

        // 用户断开连接
        socket.on("disconnect", () => {
            // 处理聊天室断开
            const user = users.get(socket.id);
            if (user) {
                users.delete(socket.id);
                socket.broadcast.emit("user-left", user.id);
                console.log(`User ${user.username} left`);
            }

            // 处理游戏房间断开
            const roomId = socket.roomId;
            if (roomId) {
                const room = gameRooms.get(roomId);
                if (room) {
                    const playerIndex = room.players.findIndex(p => p.socketId === socket.id);
                    if (playerIndex !== -1) {
                        const player = room.players[playerIndex];
                        room.players.splice(playerIndex, 1);

                        socket.broadcast.to(roomId).emit("player-left", {
                            playerId: player.id,
                            username: player.username
                        });

                        if (room.players.length === 0) {
                            if (room.timer) clearInterval(room.timer);
                            gameRooms.delete(roomId);
                            console.log(`Room ${roomId} deleted`);
                        } else if (room.gameState === "playing" && player.id === room.currentDrawerId) {
                            endRound(roomId);
                        }
                    }
                }
            }

            console.log("Client disconnected", socket.id);
        });
    });

    httpServer
        .once("error", (err) => {
            console.error(err);
            process.exit(1);
        })
        .listen(port, () => {
            console.log(`> Ready on http://${hostname}:${port}`);
        });
});
