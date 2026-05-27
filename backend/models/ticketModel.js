
const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
    //a reference to the order document that this ticket is a part of.- this provide traceability, allowing us to see which purchase generated this specific ticket.
    order:{
        type:mongoose.Schema.Types.ObjectId,
        required:true,
        ref:'Order',
    },

    event:{
        type: mongoose.Schema.Types.ObjectId,
        required : true,
        ref : 'Event',
    },

    //direct reference to the user who owns the ticket.
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required : true,
        ref : 'User',
    },

    //the specific type of the ticket ,e.g, VIP ,General
    ticketType:{
        type:String, //e.g- VIP ,general
        reuired:true,
    },

    uniqueCode:{
        // this is most critical field for verfication- it will hold a randomly generated , unique string. -this code will converted into a QR code on the frontend.
        type: String,
        required : true,
        unique : true,
    },
    qrCode:{
        type:String, //base64 data URL
    },

    //We can add a field to track if the ticket has been used.
    isCheckedIn :{
        type:Boolean,
        default : false,
    },
},{
    timestamps:true,
});

module.exports = mongoose.model('Ticket' , ticketSchema);