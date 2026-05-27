
const express = require('express');
const router = express.Router();

//Import the controller fn
const {
    createEvent,
    getEvents,
    getEventById,
    getOrganizerEvents,
    updateEvent,
    deleteEvent,
    getMyEvents,
    getEventAttendees,
} = require('../controllers/eventController');


//import the security middleware
const { protect , organizer } = require('../middleware/authMiddleware');

//--Public Routes
router.get('/' , getEvents);


router.get('/my-events/all',protect , organizer , getMyEvents);

//--Private/Organizer Routes---
//only authenticated by organizers

router.get('/myevents' , protect , organizer, getOrganizerEvents);

router.get('/:id' , getEventById);

router.get('/:eventId/attendees' , protect , organizer , getEventAttendees);

router.post('/' , [protect , organizer] , createEvent);
// cahin the routes that have the same path but different http method
router
    .route('/:id')
    .put([protect , organizer] , updateEvent) //Route to update a specic event.
    .delete([protect , organizer] , deleteEvent);


module.exports = router;