const express = require("express");
const Router = express.Router();
const { registerUser, login, logout, refreshToken, getallusers } = require("../../controllers/auth/authcontroller");
const authmiddleware = require("../../middlewares/authmiddleware");

Router.post("/register", registerUser);
Router.post("/login", login);

// Protected routes (require authmiddleware)
Router.get("/users", authmiddleware, getallusers);
Router.post("/logout", authmiddleware, logout);

Router.post("/refresh", refreshToken);

module.exports = Router;

