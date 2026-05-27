
const express = require('express');
const router = express.Router();
const { createPaymentIntent , createOrder ,getMyTickets, deleteTicket ,getEventStats , getSalesByType} = require('../controllers/orderController');

const { protect, organizer } = require('../middleware/authMiddleware');


//define the route for creating a payment intent

router.post('/create-payment-intent' , protect, createPaymentIntent);

router.post('/' , protect , createOrder);

//route to fetch the user's tickets
router.get('/my-tickets',protect , getMyTickets);

//new analytics route---
router.get('/stats/:eventId' , protect ,organizer , getEventStats);

// route for per-type sales analytics
router.get('/stats/by-type/:eventId' , protect , organizer , getSalesByType);

router.delete('/my-tickets/:id' , protect , deleteTicket);

module.exports = router;