



const asyncHandler = require('express-async-handler');

const Event = require('../models/eventModel');
const mongoose = require('mongoose');
const Ticket = require('../models/ticketModel');

// --- Placeholder Functions ---
// Will implement the logic for each of these in the upcoming tasks.




// @desc    Create a new event
// @route   POST /api/events
// @access  Private/Organizer
const createEvent = asyncHandler(async (req,res) => {
    const { title , description , date , location , image , ticketTypes } = req.body;

    //adding basic validation to ensure all required fields are present
    if(!title || !description || !date || !location || !image || !Array.isArray(ticketTypes) || ticketTypes.length === 0){
        res.status(400);
        throw new Error('Please include all event fields.');
    }

    if(title.length < 3){
        res.status(400);
        throw new Error('Title must be at least 3 characters long.');
    }

    //check if the date is a valid date and not in the past
    const eventData = new Date(date);
    if (isNaN(EventDetailPage.getTime()) || eventDate < new Date()) {
        res.status(400);
        throw new Error('Please provide a valid future date for the event.');
    }

    //Valdate the ticketTypes array
    if (!Array.isArray(ticketTypes) || ticketTypes.length === 0){
        res.status(400);
        throw new Error('Event must at least one ticket type.');
    }

    for (const ticket of ticketTypes){
        if (!ticket.name || ticket.price == null || ticket.quantity == null){
            res.status(400);
            throw new Error('Each ticket must have a name, price and quantity');
        }

        if (ticket.price < 0 || ticket.quantity < 1){
            res.status(400);
            throw new Error('Ticket price cannot be negative and quantity must be at least 1.');
        }
    }

    // create the event object to be saves to the db
    const event = await Event.create({
        organizer:req.user._id, //Id of logged-in organizer
        title,
        description,
        date,
        location,
        image,
        ticketTypes,
    });

    //logic to be implemented in the next task
    res.status(201).json(event);
});

// @desc    Fetch all public events
// @route   GET /api/events
// @access  Public
const getEvents = asyncHandler(async (req,res) =>{
    // 1. Use the Event model to find all documents in the 'events' collection.
    const filter = {};
    
    //check for a keyword query parameter for text search.
    if (req.query.keyword){
        //the query will match if the keyword is found in Either the title OR the description.
        filter.$or = [
            {
                title: {
                    $regex:req.query.keyword,
                    $options: 'i'
                }
            },
            {
                description:{
                    $regex : req.query.keyword,
                    $options:'i'
                }
            },
        ];
    }

    //check for a date query parameter
    if (req.query.date){
        const searchDate = new Date(req.query.date);

        //To find all events on the specific day.we need to create a date range .The start of the day is inclusive.
        const startOfDay = new Date(searchDate.setHours(0,0,0,0));

        //The end of the day(exclusive)
        const endOfDay = new Date(searchDate.setHours(23,59,59,999));


        //we add a condition to our filter for the date field.
        filter.date = {
            $gte : startOfDay,
            $lte : endOfDay
        };
    }

    //note on categories :If add a category field to your eventModel
    if (req.query.category){
        filter.category = req.query.category;
    }

     //execute the query using the dynamically constructed filter object.
    const events = await Event.find(filter).sort({ date:1 });
    res.status(200).json(events);
})

// @desc    Fetch a single event by ID
// @route   GET /api/events/:id
// @access  Public
const getEventById = asyncHandler (async (req,res) => {
    //finding the event in the db using ID from the url parameter.
    const event = await Event.findById(req.params.id);

    //check if an event was actually found
    if (event){
        res.status(200).json(event);
    }else{
        res.status(404);
        throw new Error('event not found.')
    }
    
});



// @desc    Fetch all events for the logged-in organizer
// @route   GET /api/events/myevents
// @access  Private/Organizer
const getOrganizerEvents = asyncHandler(async (req,res)=>{
    //use the event model's find() method to query the db
    const  events = await Event.find( { organizer: req.user._id } );
    res.status(200).json(events);
});

// @desc    Update an event
// @route   PUT /api/events/:id
// @access  Private/Organizer

const updateEvent = asyncHandler(async(req,res) => {   
    const event = await Event.findById(req.params.id);

    //first ,check if the event even exists.
    if (!event){
        res.status(404); //Not found
        throw new Error('Event not found')
    }

    // here comparing the organizer field on the event document with the ID user logged in
    if (event.organizer.toString() !== req.user._id.toString()){
        res.status(401); //Unauthorized
        throw new Error('User not authorized to update this event');
    }

    // if the user is the owner,update the event fields.
    event.title = req.body.title || event.title;
    event.description = req.body.description || event.description;
    event.date = req.body.date || event.date;
    event.location = req.body.location || event.location;
    event.image = req.body.image || event.image;
    event.ticketTypes = req.body.ticketTypes || event.ticketTypes;

    // save the updated event document back to the db.
    const updatedEvent = await event.save();

    res.status(200).json(updatedEvent);
});


// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private/Organizer

const deleteEvent = asyncHandler(async (req,res) => {

    //find the event by its ID from url parameter
    const event = await Event.findById(req.params.id);

    if (!event){
        res.status(404);
        throw new Error('event not found.');

    }
    if (event.organizer.toString() !== req.user._id.toString()){
        res.status(401);
        throw new Error('User not authorized to delete this event.');
    }
    await event.deleteOne();
    res.status(200).json({ message: 'Event removed' });
});

// @desc    Fetch all events for a specific organizer
// @route   GET /api/events/my-events
// @access  Private/Organizer
const getMyEvents = asyncHandler(async (req,res) => {
    const organizerId = req.user._id;

    const events = await Event.find({ organizer:organizerId }).sort({ createdAt: -1 });

    res.status(200).json(events); 
});


// @desc    Get the list of attendees for a specific event
// @route   GET /api/events/:eventId/attendees
// @access  Private/Organizer
const getEventAttendees = asyncHandler(async (req,res) => {
    const { eventId } = req.params;
    const organizerId = req.user.id ;

    //critical security check----
    const event = await Event.findById(eventId);
    if (!event){
       res.status(404);
       throw new Error('Event not found');
    }

    //compare the event's organizer ID with the logged-in user's ID.
    if (event.organizer.toString() !== organizerId){
        res.status(403);
        throw new Error('User not authorized to view attendees for this event.');
    }

    // the Aggregation Pipelines---
    //this pipeline with join  the tickets collection to find only tickets for the specific events.
    const attendee = await Ticket.aggregate([
        //stage 1: Filter the tickets collection to find only tickets for the specified events
        {
            $match: {
                event : new mongoose.Types.ObjectId(eventId)
            },            
        },
        // stage 2: Join the users collection.This is like a Left Join in sql
        {
            $lookup: {
                from : 'users',
                localField: 'user',
                foreignField: '_id',
                as: 'attendeeDetails',
            },
        },

        //stage 3: $unwind the results.$lookup creates an array.Since each ticket has one user, we deconstruct the array to make the user's details
        {
            $unwind : '$attendeeDetails',
        },

        {
          $lookup: {
            from: 'events',
            localField: 'event',
            foreignField: '_id',
            as: 'eventDetails'
          }
        },
        {
          $unwind: '$eventDetails'
        },

        //stage 5: Reshape the output for a clean, predictable response to the frontend
        {
            $project : {
                _id : 0,
                ticketId : '$_id',
                attendeeName : '$attendeeDetails.name',
                attendeeEmail : '$attendeeDetails.email',
                //this is an advanced expression to find the name if the ticket type from the events of subdocument array.
                ticketType : '$ticketType'
            },
        },
    ]);
    // ------send the Response---
    res.json(attendee);
});

module.exports = {
    createEvent,
    getEventById,
    getEvents,
    getOrganizerEvents,
    updateEvent,
    deleteEvent,
    getMyEvents,
    getEventAttendees,
}