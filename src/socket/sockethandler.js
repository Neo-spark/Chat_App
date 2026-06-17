const Message = require("../modals/messageModal");
const Room = require("../modals/roomModal");

// Global map to track online users: Map<userId, socketId>
const onlineUsers = new Map();

const socketHandler = (io) => {
    io.on("connection", (socket) => {
        console.log("A user connected! Socket ID:", socket.id);

        // --- 1. Online Status Tracker ---
        socket.on("user_connected", (userId) => {
            onlineUsers.set(userId, socket.id);
            console.log(`User ${userId} is now online (Socket: ${socket.id})`);
            // Broadcast to everyone that this user is online
            io.emit("user_status_change", { userId, isOnline: true });
        });

        // --- 2. Room Management ---
        socket.on("join_room", (roomId) => {
            socket.join(roomId);
            console.log(`Socket ${socket.id} joined room ${roomId}`);
        });

        // --- 3. Typing Indicators ---
        socket.on("typing", ({ roomId, senderId }) => {
            socket.to(roomId).emit("display_typing", { senderId, isTyping: true });
        });

        socket.on("stop_typing", ({ roomId, senderId }) => {
            socket.to(roomId).emit("display_typing", { senderId, isTyping: false });
        });

        // --- 4. Messaging & Read Receipts ---
        socket.on("send_message", async (data) => {
            try {
                const { senderId, roomId, messageContent } = data;

                const newMessage = new Message({
                    sender: senderId,
                    room: roomId,
                    message: messageContent
                });
                await newMessage.save();

                await Room.findByIdAndUpdate(roomId, {
                    $push: { messages: newMessage._id },
                    lastMessage: newMessage._id
                });

                // Emit to the room
                io.to(roomId).emit("receive_message", newMessage);
                console.log(`Message sent to room ${roomId} by ${senderId}`);
            } catch (error) {
                console.error("Error saving message:", error);
                socket.emit("error", "Could not send message");
            }
        });

        socket.on("message_delivered", async ({ messageId, userId }) => {
            try {
                const updatedMsg = await Message.findByIdAndUpdate(
                    messageId,
                    { $addToSet: { deliveredTo: userId } }, // $addToSet prevents duplicates
                    { new: true }
                );
                // Notify the sender that it was delivered
                if(updatedMsg) {
                     io.to(updatedMsg.room.toString()).emit("message_status_update", {
                        messageId,
                        status: "delivered",
                        userId
                     });
                }
            } catch(e) {
                console.error(e);
            }
        });

        socket.on("message_seen", async ({ messageId, userId }) => {
            try {
                const updatedMsg = await Message.findByIdAndUpdate(
                    messageId,
                    { $addToSet: { seenBy: userId } },
                    { new: true }
                );
                // Notify the sender that it was seen
                if(updatedMsg) {
                    io.to(updatedMsg.room.toString()).emit("message_status_update", {
                        messageId,
                        status: "seen",
                        userId
                    });
                }
            } catch(e) {
                console.error(e);
            }
        });

        // --- 5. Disconnect handling ---
        socket.on("disconnect", () => {
            console.log("User disconnected:", socket.id);
            // Find which user this socket belonged to and remove them
            for (let [userId, socketId] of onlineUsers.entries()) {
                if (socketId === socket.id) {
                    onlineUsers.delete(userId);
                    io.emit("user_status_change", { userId, isOnline: false });
                    console.log(`User ${userId} went offline`);
                    break;
                }
            }
        });
    });
};

module.exports = socketHandler;
