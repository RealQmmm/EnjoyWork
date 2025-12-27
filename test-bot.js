
const io = require("socket.io-client");

const socket = io("http://localhost:3000");

const ROOM_ID = "9S2U1G"; // Hardcoded from previous step
const PLAYER = {
    id: "bot-" + Date.now(),
    username: "BotPlayer",
    avatar: "bot.png"
};

console.log("Connecting to server...");

socket.on("connect", () => {
    console.log("Connected to server:", socket.id);

    console.log(`Joining room ${ROOM_ID}...`);
    socket.emit("join-room", { roomId: ROOM_ID, player: PLAYER });
});

socket.on("room-joined", (data) => {
    console.log("Bot joined room successfully!", data);
});

socket.on("error", (err) => {
    console.error("Socket error:", err);
    process.exit(1);
});

socket.on("game-started", () => {
    console.log("GAME_STARTED event received!");
});

socket.on("round-started", (data) => {
    console.log("ROUND_STARTED event received!", data);
});

socket.on("draw-data", (data) => {
    console.log("DRAW_DATA_RECEIVED:", data);
    // Exit successfully after receiving first draw data
    // This confirms synchronization works
    console.log("VERIFICATION SUCCESSFUL");
    process.exit(0);
});

// Timeout after 60 seconds
setTimeout(() => {
    console.log("Test timed out!");
    process.exit(1);
}, 60000);
