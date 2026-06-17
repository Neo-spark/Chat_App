const express = require("express");
const authmiddleware = require("../middlewares/authmiddleware");
// Import the new functions
const {
    createRoom,
    createMassage,
    getUserRooms,
    getMessages,
    addMember,
    removeMember,
    makeAdmin,
    removeAdmin
} = require("../controllers/actions/taskcontroller");
const Router = express.Router();

Router.post("/rooms/create", authmiddleware, createRoom);
Router.post("/rooms/add-member", authmiddleware, addMember);
Router.post("/rooms/remove-member", authmiddleware, removeMember);
Router.post("/rooms/make-admin", authmiddleware, makeAdmin);
Router.post("/rooms/remove-admin", authmiddleware, removeAdmin);
Router.post("/message/create", authmiddleware, createMassage);

// Add the new GET routes
Router.get("/rooms", authmiddleware, getUserRooms);
Router.get("/messages/:roomId", authmiddleware, getMessages);

module.exports = Router;
