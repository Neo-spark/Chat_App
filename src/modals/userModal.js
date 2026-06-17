const mongoose = require("mongoose");
const validator = require("validator");
const userSchema = new mongoose.Schema({
    name:
    {
        type: String,
        required: true,
        trim: true
    },
 
    email:
    {
        type: String,
        required: true,
        unique: true,
        trim: true,
        validate(value) {
            if (!validator.isEmail(value)) {
                throw new Error("Invalid email");
            }
        }
    },
    password:
    {
        type: String,
        required: true,
        trim: true,

    },
    refresh_token:
    {
        type:String,
        trim:true,
        default:null
    }
},
{
    timestamps: true
}
);

const User = mongoose.model("User", userSchema);
module.exports = User;