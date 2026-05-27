
const asyncHandler = require('express-async-handler');

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const QRCode = require('qrcode');

const Event = require('../models/eventModel');

const Order = require('../models/orderModel');
const Ticket = require('../models/ticketModel');
const mongoose = require('mongoose');



// @desc    Create a new Stripe Payment Intent
// @route   POST /api/orders/create-payment-intent
// @access  Private

const createPaymentIntent = asyncHandler(async (req,res) => {
    const { eventId , tickets:itemsToPurchase  } = req.body;
    const userId = req.user.id;

    //validate the incomming data
    if (!eventId || !itemsToPurchase || itemsToPurchase.length === 0){
        res.status(400);
        throw new Error('Missing eventId or ticket information.');
    }

    // fetch the event from db to get authoritative pricing
    const event = await Event.findById(eventId);
    if (!event){
        res.status(404);
        throw new Error('Event not found.');
    }

    // calculate the total order amount on the server
    let totalAmount = 0;
    for (const item of itemsToPurchase){
        //find the corresponding ticket type in the event document
        const ticketType = event.ticketTypes.id(item.ticketTypeId);
        if (!ticketType){
            res.status(400);
            throw new Error(`Ticket type with id ${item.ticketTypeId} not found for this event.`);
        }
        totalAmount += ticketType.price * item.quantity;
    }

    // create a paymentIntent with stripe
    const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(totalAmount * 100),
        currency:'usd',
        metadata:{
            eventId : event.id,
            userId : req.user.id  //req.user id from our protect middleware.
        }
    });

    //send the client_secret back to the frontend
    res.status(201).json({
        clientSecret : paymentIntent.client_secret,
    });
});



// @desc    Create a new order after successful payment
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req,res) => {
    const { eventId , tickets: purchasedTickets , paymentIntentId } = req.body;
    const userId = req.user.id;

    //fetch event for pricing
    const event = await Event.findById(eventId);
    if (!event) {
        res.status(404);
        throw new Error('event not found');
    }

    //calculate total securely
    let totalAmount = 0;
    for (const t of purchasedTickets){
        const ticketType = event.ticketTypes.id(t.ticketTypeId);
        if (!ticketType){
            res.status(400);
            throw new Error(`Ticket type ${t.ticketTypeId} not found.`)
        }
        totalAmount += ticketType.price * t.quantity;
    }
    
    //create order
    const order = await Order.create({
        //link the order to the logged-in user and specific events
        user: userId,
        event: eventId,

        //store the total amount,calculated securely onthe server.
        totalAmount,

        //create a detailed record of the tickets purchased
        tickets: purchasedTickets.map(t => {
            // /* ticketType : event.ticketTypes.id(t.ticketTypeId).name,
            // quantity : t.quantity,
            // price: event.ticketTypes.id(t.ticketTypeId).price, */
            const typeDoc = event.ticketTypes.id(t.ticketTypeId);
            if (!typeDoc){
                throw new Error(`Ticket type ${t.ticketTypeId} not found.`)
            }
            return {
                ticketType: typeDoc.name,
                quantity: t.quantity,
                price: typeDoc.price,
            };
            
        }),

        //store a reference tot the stripe payment Intent
        paymentIntentId,
    });
    
    if (!order) {
      res.status(500);
      throw new Error("Failed to create order document.");
    }

      //--create Individual ticket document---
    const createdTickets = []; //an array to hold all the tickets we generate

      for (const item of order.tickets) {
        for (let i = 0; i < item.quantity; i++) {
          //create a new instance of the ticket model
          const newTicket = new Ticket({
            order: order._id,
            user: userId,
            event: eventId,
            ticketType: item.ticketType,
          });

          newTicket.uniqueCode = newTicket._id.toString();

          //we use the async fn
          const qrCodeDataUrl = await QRCode.toDataURL(newTicket.uniqueCode);

          newTicket.qrCode = qrCodeDataUrl; //ensuring that ticketModel has a field like qrcode string

          //savethe newly created ticket document to the document to the database
          await newTicket.save();

          //add the fully saved ticket (with its _id) to our results array.
          createdTickets.push(newTicket);
        }
      }

res.status(201).json({
    message:'Order created successfully.',
    order,
    tickets:createdTickets, //send the newly tickets back to the client
});
});

// @desc    Get tickets for the logged-in user
// @route   GET /api/orders/my-tickets
// @access  Private
const getMyTickets = asyncHandler(async (req,res) => {
    //find all tickets where the user field matches the logged-in user's ID
    const tickets = await Ticket.find({ user:req.user.id })

    //use .populate() to fetch and embed related data
    .populate({
        path : 'event',
        select : 'title date location image',
    })

    // .populate({
    //     path : 'ticketType',
    //     select : 'name'
    // })
    .sort({ createdAt : -1 }); //sort by creation date,newest first


    if (!tickets.length === 0){
        res.status(404);
        throw new Error('No tickets found this user.');
    }

    res.status(200).json(tickets);
});

// @desc    Delete a ticket (only by owner/attendee)
// @route   DELETE /api/orders/my-tickets/:id
// @access  Private
const deleteTicket = asyncHandler(async (req,res) => {
    const ticket = await Ticket.findById(req.params.id);


    if (!ticket){
        res.status(404);
        throw new Error("Ticket not found");
    }

    //logic to ensure that attendee can delete the ticket 
    if (ticket.user.toString() !== req.user.id){
        res.status(403);
        throw new Error("Not authorized to delete this ticket.");
    }

    await ticket.deleteOne();
    res.status(200).json({ message: "Ticket delete successfully. "})
});


// @desc    Get sales statistics for a specific event
// @route   GET /api/orders/stats/:eventId
// @access  Private/Organizer
const getEventStats = asyncHandler(async (req,res) => {
    const { eventId } = req.params;
    const organizerId = req.user.id;

    //----security check: verify ownership ----
    //before providing stats ,we must ensure the person asking owns the events
    const event = await Event.findById(eventId);
    if (!event){
        throw new Error('Error not found');
    }

    //compare the event's organize ID with the logged-in user's ID
    if (event.organizer.toString() !== organizerId){
        res.status(403);
        throw new Error('User not authorized to view stats for this event.');
    }

    //2.Aggregation pipeline---
    const stats = await Order.aggregate([
        //stage 1:Filter documents to only include orders for the specified events
        {
            $match: { event : new mongoose.Types.ObjectId(eventId) },
        },

        //stage 2:group all matched orders into a single result and calculates.
        {
            $group:{
                _id: '$event',//group by the event Id
                totalRevenue: { $sum: '$totalAmount' },
                totalTicketsSold: { $sum: { $sum: '$tickets.quantity' } },
            },
        },
        // stage 3: Reshape the output for a cleaner response
        {
            $project:{
                _id: 0, //exclusive the default _id field from the output
                totalRevenue: 1, //Include totalRevenue
                totalTicketsSold: 1, //Include totalTicketsSold
            },
        },
    ]);

    //---send the response----
    if (stats.length > 0){
        res.json(stats[0]);
    }else{
        //If no orders were found,return zero values
        res.json({
            totalRevenue:0,
            totalTicketsSold:0,
        });
    }
});

const getSalesByType = asyncHandler(async (req,res) => {
    const { eventId } = req.params;

    //security check:verify the organizer owns this event
    const event = await Event.findById(eventId);
    if (!event || event.organizer.toString() !== req.user.id){
        res.status(403);
        throw new Error('Not authorized to access stats for this events.');
    }

    const salesByType = await Order.aggregate([
        //stage 1:Match only orders for the specified event.
        { $match: { event : new mongoose.Types.ObjectId(eventId) } },

        // stage 2: Deconstruct the tickets array .If an order has 2 VIP and 1 GA ticker,this creates two seperate documents in the pipeline.
        { $unwind : '$tickets' },

        //stage 3: Group the documents by the tickets type's ID and sum their quantities.
        {
            $group: {
                _id: '$tickets.ticketType',
                totalSold : { $sum : '$tickets.quantity' } //sum the quantities for each type
            }
        },

        //stage 4. Join with the event collection to get the name of the ticket type
        {
            $lookup : {
                from :'events',
                localField : '_id',
                foreignField:'ticketTypes._id',
                as: 'ticketTypeDetails'
            }
        },

        //stage 5: Reshape the data for a clean output.
        {
            $project:{
                _id:0, //exclude the default _id
                //find the specific ticket type name from the details we just looked up.
                label: { $arrayElemAt : [
                    { $map: {
                        input : { $filter : { input : '$ticketTypeDetails.ticketTypes' , as: 'tt' , cond : { $eq: [ '$$tt._id' , '$_id' ] } } },
                        as : 'filtered',
                        in : '$$filtered.name'
                    } } , 0
                ]
                },
                value : '$totalSold'
            }
        }
    ]);
    res.json(salesByType);
});

module.exports = {
    createPaymentIntent,
    createOrder,
    getMyTickets,
    deleteTicket,
    getEventStats,
    getSalesByType,
};