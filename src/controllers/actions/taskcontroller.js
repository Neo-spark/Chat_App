const User = require("../../modals/userModal");
const Room = require("../../modals/roomModal");
const Message = require("../../modals/messageModal");

// Create private or public room
const createRoom = async (req, res) => {
    try {
        // req.user.user comes from your authmiddleware payload
        const userId = req.user.user;

        // Frontend should send an array of member IDs and an optional groupName
        const { members, groupName } = req.body;

        if (!members || !Array.isArray(members) || members.length === 0) {
            return res.status(400).json({ message: "Please provide an array of members" });
        }

        // If members length is exactly 1, it's a private chat
        if (members.length === 1) {
            const memberId = members[0];

            if (memberId.toString() === userId.toString()) {
                return res.status(400).json({ message: "Cannot create a private chat with yourself" });
            }

            const member = await User.findById(memberId);
            if (!member) {
                return res.status(400).json({ message: "Member not found" });
            }
            const existingRoom = await Room.findOne({
                isPrivate: true,
                members: { $all: [memberId, userId] }
            });
            if (existingRoom && existingRoom.members.length === 2) {
                return res.status(200).json({
                    message: "Private room already exists",
                    room: existingRoom
                });
            }

            const room = await Room.create({
                name: member.name,
                createdBy: userId,
                members: [memberId, userId],
                admins: [],
                isPrivate: true,
                description: "Private room"
            });

            return res.status(200).json({ message: "Private room created successfully", room });
        }

        // If members length > 1, it's a public group
        else {
            if (!groupName) {
                return res.status(400).json({ message: "Group name is required for public groups" });
            }

            // Make sure the creator is included in the members array without duplicates
            const allMembers = [...new Set([...members, userId])];
            
            const room = await Room.create({
                name: groupName, // Name based on the provided group name
                createdBy: userId,
                members: allMembers,
                admins: [userId],
                isPrivate: false,
                description: `Public group`
            });

            return res.status(200).json({ message: "Public group created successfully", room });
        }
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}


//create massage 
const createMassage = async (req, res) => {
    try {
        const senderId = req.user.user;
        const { roomId, message } = req.body;

        if (!roomId || !message || !message.trim()) {
            return res.status(400).json({ message: "roomId and message are required" });
        }

        const room = await Room.findById(roomId);
        if (!room) {
            return res.status(400).json({ message: "room not found" });
        }

        const isMember = room.members.some(
            (member) => member.toString() === senderId.toString()
        );

        if (isMember) {
            const newMessage = await Message.create({
                sender: senderId,
                room: roomId,
                message: message.trim(),
                deliveredTo: [senderId],
                seenBy: [senderId],
                createdAt: Date.now()
            });

            room.lastMessage = newMessage._id;
            room.updatedAt = Date.now();
            await room.save();

            return res.status(200).json({ message: "message created successfully", data: newMessage });
        }
        else {
            return res.status(400).json({ message: "you are not a member of this room" });
        }
    }
    catch (error) {
        return res.status(500).json({ message: error.message });
    }
};


//GET THE ALL ROOMS (DASHBIOARD)
// Get all rooms for a user (Dashboard)
const getUserRooms = async (req, res) => {
    try {
        const userId = req.user.user;

        const rooms = await Room.find({ members: userId })
            .populate("members", "name email")
            .populate("createdBy", "name email")
            .sort({ updatedAt: -1 });

        // Backend Fix: Override room name for Private Chats
        const formattedRooms = rooms.map(room => {
            const roomObj = room.toObject(); // Convert to plain JS object to modify it
            
            if (roomObj.isPrivate && roomObj.members.length === 2) {
                // Find the member who is NOT the current user requesting the API
                const otherMember = roomObj.members.find(
                    member => member._id.toString() !== userId.toString()
                );
                
                if (otherMember) {
                    roomObj.name = otherMember.name; // Replace name dynamically
                }
            }
            return roomObj;
        });

        return res.status(200).json({ message: "Rooms fetched successfully", rooms: formattedRooms });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};


// Get all messages for a specific room
const getMessages = async (req, res) => {
  try {
        const userId = req.user.user;
        const roomId = req.params.roomId;

        const room = await Room.findById(roomId);
        if (!room) {
            return res.status(404).json({ message: "Room not found" });
        }

        const isMember = room.members.some(
            (member) => member.toString() === userId.toString()
        );

        if (!isMember) {
            return res.status(403).json({ message: "You are not a member of this room" });
        }

        const messages = await Message.find({ room: roomId })
            .populate("sender", "name email")
            .sort({ createdAt: 1 });

        return res.status(200).json({ message: "Messages fetched successfully", messages });
    } catch (error) {
        return res.status(500).json({ message: error.message });
  }
};

const addMember = async (req, res) => {
    try {
        const userId = req.user.user;
        const { roomId, memberId } = req.body;

        if (!roomId || !memberId) {
            return res.status(400).json({ message: "roomId and memberId are required" });
        }

        const room = await Room.findById(roomId);
        if (!room) {
            return res.status(404).json({ message: "Room not found" });
        }

        if (room.isPrivate) {
            return res.status(400).json({ message: "Cannot add members to a private chat" });
        }

        const isAdmin = room.admins.some(
            (admin) => admin.toString() === userId.toString()
        );

        if (!isAdmin) {
            return res.status(403).json({ message: "Only admins can add members" });
        }

        const memberExists = await User.findById(memberId);
        if (!memberExists) {
            return res.status(404).json({ message: "User to add not found" });
        }

        const alreadyMember = room.members.some(
            (member) => member.toString() === memberId.toString()
        );

        if (alreadyMember) {
            return res.status(400).json({ message: "User is already a member" });
        }

        room.members.push(memberId);
        await room.save();

        return res.status(200).json({
            message: "Member added successfully",
            room
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const removeMember = async (req, res) => {
    try {
        const userId = req.user.user;
        const { roomId, memberId } = req.body;

        if (!roomId || !memberId) {
            return res.status(400).json({ message: "roomId and memberId are required" });
        }

        const room = await Room.findById(roomId);
        if (!room) {
            return res.status(404).json({ message: "Room not found" });
        }

        if (room.isPrivate) {
            return res.status(400).json({ message: "Cannot remove members from a private chat" });
        }

        const isAdmin = room.admins.some(
            (admin) => admin.toString() === userId.toString()
        );

        if (!isAdmin) {
            return res.status(403).json({ message: "Only admins can remove members" });
        }

        const isMember = room.members.some(
            (member) => member.toString() === memberId.toString()
        );

        if (!isMember) {
            return res.status(400).json({ message: "User is not a member of this room" });
        }

        if (memberId.toString() === room.createdBy.toString()) {
            return res.status(400).json({ message: "Group creator cannot be removed" });
        }

        room.members = room.members.filter(
            (member) => member.toString() !== memberId.toString()
        );

        room.admins = room.admins.filter(
            (admin) => admin.toString() !== memberId.toString()
        );

        await room.save();

        return res.status(200).json({
            message: "Member removed successfully",
            room
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const makeAdmin = async (req, res) => {
    try {
        const userId = req.user.user;
        const { roomId, memberId } = req.body;

        if (!roomId || !memberId) {
            return res.status(400).json({ message: "roomId and memberId are required" });
        }

        const room = await Room.findById(roomId);
        if (!room) {
            return res.status(404).json({ message: "Room not found" });
        }

        if (room.isPrivate) {
            return res.status(400).json({ message: "Private chat does not support admins" });
        }

        const isAdmin = room.admins.some(
            (admin) => admin.toString() === userId.toString()
        );

        if (!isAdmin) {
            return res.status(403).json({ message: "Only admins can make another admin" });
        }

        const isMember = room.members.some(
            (member) => member.toString() === memberId.toString()
        );

        if (!isMember) {
            return res.status(400).json({ message: "User must be a room member first" });
        }

        const alreadyAdmin = room.admins.some(
            (admin) => admin.toString() === memberId.toString()
        );

        if (alreadyAdmin) {
            return res.status(400).json({ message: "User is already an admin" });
        }

        room.admins.push(memberId);
        await room.save();

        return res.status(200).json({
            message: "Admin added successfully",
            room
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const removeAdmin = async (req, res) => {
    try {
        const userId = req.user.user;
        const { roomId, memberId } = req.body;

        if (!roomId || !memberId) {
            return res.status(400).json({ message: "roomId and memberId are required" });
        }

        const room = await Room.findById(roomId);
        if (!room) {
            return res.status(404).json({ message: "Room not found" });
        }

        if (room.isPrivate) {
            return res.status(400).json({ message: "Private chat does not support admins" });
        }

        const isAdmin = room.admins.some(
            (admin) => admin.toString() === userId.toString()
        );

        if (!isAdmin) {
            return res.status(403).json({ message: "Only admins can remove another admin" });
        }

        const targetIsAdmin = room.admins.some(
            (admin) => admin.toString() === memberId.toString()
        );

        if (!targetIsAdmin) {
            return res.status(400).json({ message: "User is not an admin" });
        }

        if (memberId.toString() === room.createdBy.toString()) {
            return res.status(400).json({ message: "Group creator admin cannot be removed" });
        }

        if (room.admins.length === 1) {
            return res.status(400).json({ message: "At least one admin is required" });
        }

        room.admins = room.admins.filter(
            (admin) => admin.toString() !== memberId.toString()
        );

        await room.save();

        return res.status(200).json({
            message: "Admin removed successfully",
            room
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};


// FIXED: Export createMassage properly
module.exports = {
    createRoom,
    createMassage,
    getUserRooms,
    getMessages,
    addMember,
    removeMember,
    makeAdmin,
    removeAdmin
};
