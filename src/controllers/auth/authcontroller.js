const User = require("../../modals/userModal");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


//generate token access
const generateAccessToken = async (userId) => {
    return jwt.sign({ user: userId }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "15m" });
};

//generate refresh token
const generateRefreshToken = async (userId) => {
    return jwt.sign({ user: userId }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: "1d" });
};


//register user
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ message: "Please provid all the feilds" });
    }
    const pass = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password:pass});
   //create automatically saves the data
    if (user) {
        res.status(201).json({ message: "user created successfully" },
            {
                name: user.name,
                email: user.email,
                id: user._id
            });
    }
};



//login feature
const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }

    // Corrected findOne query
    const user = await User.findOne({ email });
    if (!user) {
        return res.status(400).json({ message: "User not found" });
    }

    // Check if the password matches
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
        return res.status(400).json({ message: "Invalid credentials" });
    }

    // Generate tokens (remember to await if they are async functions)
    const access_token = await generateAccessToken(user._id);
    const refresh_token = await generateRefreshToken(user._id);

    // Save refresh token to the database
    user.refresh_token = refresh_token;
    await user.save();


    //save refreshtoken in cookies
    res.cookie(
        "refreshtoken",refresh_token,
        {
            httpOnly:true,
            secure:false,
            sameSite:"strict",
            maxAge:7*24*60*60*1000
        }
    );


    // Send the access token and user info in the JSON response
    return res.status(200).json({
        message: "User logged in successfully",
        access_token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email
        }
    });
};


//logout feature
const logout = async (req, res) => {
    try {
        // The token payload was generated as { user: userId } in generateAccessToken
        const userId = req.user.user; 
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        user.refresh_token = null;
        await user.save();
        
        // Also clear the HTTP-only cookie!
        res.clearCookie("refreshtoken");

        res.status(200).json({ message: "user logged out successfully" });

        res.status(200).json({ message: "user logged out successfully" });
    }
    catch (error) {
        return res.status(400).json({ message: error.message });
    }
}

//Refresh_token
const refreshToken = async (req, res) => {
    try {
        const token = req.cookies.refreshtoken;
        
        if (!token) {
            return res.status(400).json({ message: "refresh token missing" });
        }
        
        const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
        if (!decoded) {
            return res.status(400).json({ message: "invalid refresh token" });
        }
        
        // FIXED: Used findById since decoded.user is the _id
        const user = await User.findById(decoded.user);
        if (!user) {
            return res.status(400).json({ message: "user not found" });
        }

        if (user.refresh_token !== token) {
            return res.status(400).json({ message: "Invalid token" });
        }
        
        const Accesstoken = await generateAccessToken(user._id);
        return res.status(200).json({ message: "new access token generated", Accesstoken });
        
    } catch (error) {
        return res.status(401).json({
            message: error.message
        });
    }
};

// Get all users (for searching contacts)
const getallusers = async (req, res) => {
    try {
        // Find all users except the currently logged in user
        const currentUserId = req.user.user;
        const users = await User.find({ _id: { $ne: currentUserId } }).select("-password -refresh_token");
        return res.status(200).json({ users });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = { registerUser, login, logout, refreshToken, getallusers };
