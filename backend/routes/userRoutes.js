
const express = require('express');

const { registerUser , loginUser } = require('../controllers/userController');

const router = express.Router(); //here the router object will be used to define our routes

router.post('/register' , registerUser);

router.post('/login' , loginUser);

module.exports = router;