const mongoose=require("mongoose");

const messageSchema=new mongoose.Schema({
    sender:
    {
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    room:
    {
        type:mongoose.Schema.Types.ObjectId,
        ref:"Room",
        required:true
    },
    message:
    {
        type:String,
        required:true,
        trim:true
    },
    deliveredTo:[
    {
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }
    ],
    seenBy:[
    {
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }
    ],
    createdAt:
    {
        type:Date,
        default:Date.now()
    }

},
{timestamps:true});
const Message=mongoose.model("Message",messageSchema);
module.exports=Message;
