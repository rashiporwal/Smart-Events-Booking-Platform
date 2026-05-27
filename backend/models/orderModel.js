const mongoose = require('mongoose');

const purchasedTicketSchema = new mongoose.Schema({
    ticketType :{
        // type:mongoose.Schema.Types.ObjectId,
        type:String,
        required : true,
        // ref:'TicketType'
    },

    price:{
        type:Number,
        required:true,
    },

    quantity:{
        type: Number,
        required:true,
    },
});

const orderSchema = new mongoose.Schema({
    //reference to the event for which the ticket were purchased. - this creates a direct link to  the 'Event collection
    event:{
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref:'Event',
    },
    // a reference to the User who made the purchase - this creates a direct link to the User collection
    user:{
        type: mongoose.Schema.Types.ObjectId,
        required:true,
        ref:'User',
    },

    totalAmount:{
        type:Number,
        required: [true, 'Ordermust have a total amount.'],
    },
    //an array containing the details of the tickets purchased in this order,- Each object in this array will confirm to the 'PurchasedTicketSchema
    tickets:[purchasedTicketSchema],
},{
    timestamps:true,
}

);

module.exports = mongoose.model('Order' , orderSchema);