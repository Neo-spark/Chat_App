require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const auth = require("./routers/auth/authroutes");
const router = require("./routers/route");
const socketHandler = require("./socket/sockethandler");

//app confi

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Call the socket handler
socketHandler(io);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", auth);

app.use(express.static("../public"));

//connct to db 
connectDB();


const port = process.env.PORT || 3000;

app.use("/api", router); // Mount the main router at /api
app.use("/chat", router); // Keep this if existing code depends on it

server.listen(port, () => {
    console.log(`server is running on port ${port}`);
});
