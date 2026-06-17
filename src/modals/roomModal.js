const mongoose = require("mongoose");
const validator = require("validator");

const roomSchema = new mongoose.Schema({
    name:
    {
        type: String,
        required: true,
        trim: true
    },
    description:
    {
        type: String,
        required: true,
        trim: true
    },
    members: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    ],
    admins: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],
    messages: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Message"

        }
    ],
    lastMessage:
    {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Message",
        default: null
    },
    createdBy:
    {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    isPrivate:
    {
        type: Boolean,
        default: true
    }
},
    { timestamps: true }
);

const Room = mongoose.model("Room", roomSchema);
module.exports = Room;
