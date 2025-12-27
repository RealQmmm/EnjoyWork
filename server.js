const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = 3000;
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

    io.on("connection", (socket) => {
        console.log("Client connected", socket.id);

        // 用户加入聊天室
        socket.on("join", (user) => {
            users.set(socket.id, { ...user, socketId: socket.id });

            // 通知其他用户有新用户加入
            socket.broadcast.emit("user-joined", user);

            // 发送当前在线用户列表给新用户
            const usersList = Array.from(users.values());
            socket.emit("users-list", usersList);

            console.log(`User ${user.username} joined`);
        });

        // 接收并广播消息
        socket.on("send-message", (message) => {
            io.emit("message", message);
            console.log(`Message from ${message.username}: ${message.content}`);
        });

        // 打字状态
        socket.on("typing", ({ userId, typing }) => {
            socket.broadcast.emit("user-typing", { userId, typing });
        });

        // 用户断开连接
        socket.on("disconnect", () => {
            const user = users.get(socket.id);
            if (user) {
                users.delete(socket.id);
                socket.broadcast.emit("user-left", user.id);
                console.log(`User ${user.username} left`);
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
