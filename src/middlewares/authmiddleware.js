const User = require("../modals/userModal");
const jwt = require("jsonwebtoken");

const authmiddleware = async (req, res, next) => {
    const token = req.headers.authorization;

    if (!token || !token.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Token is not found" });
    }
    
    try {
        const tok = token.split(" ")[1];
        const decoded = jwt.verify(tok, process.env.ACCESS_TOKEN_SECRET);
        req.user = decoded; // Contains { user: userId }
        next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid token" });
    }
}

module.exports = authmiddleware;