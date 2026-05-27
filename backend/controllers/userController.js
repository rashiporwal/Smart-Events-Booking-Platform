
const asyncHandler = require('express-async-handler'); //this utility handle errors in async express-routes with try-catch block

const User = require('../models/userModel');

const jwt = require('jsonwebtoken');

// @desc    Generate a JWT
// @param   id - The user's unique ID to be embedded in the token
// We create a separate function for this to keep our code DRY (Don't Repeat Yourself)
//  also need to generate a token on login.
const generateToken = (id) =>{
    

    //jwt.sign() create a new token
    return jwt.sign({id}, process.env.JWT_SECRET , {
        expiresIn:'30d', //the token will be valid for 30days
    });
};

// @desc    Register a new user
// @route   POST /api/users/register
// @access  Public
const registerUser = asyncHandler(async (req,res) => {
    const {name , email , password , role} = req.body;

    if (!name || !email || !password || !role){
        res.status(400); //400 for bad request
        throw new Error('Please provide all required fields.');
    }

    //check for a valid email format using a simple regular expression
    const emailRegrex = /^\S+@\S+\.\S+$/;
    if (!emailRegrex.test(email)){
        res.status(400);
        throw new Error('Please provide a valid email address');
    }

    if (password.length < 6){
        res.status(400);
        throw new Error('Password must be at least 6 character long');
    }

    //check for valid role
    if (!['attendee' , 'organizer'].includes(role)){
        res.status(400);
        throw new Error('Invalid user role specified.');
    }

    //check if the user already exists in db
    const userExist = await User.findOne({ email });

    if (userExist){
        res.status(400);
        throw new Error('User with email already exists.');
    }

    //create the new user in the db
    const user = await User.create({
        name,
        email,
        password, //passes plain-text password
        role, //if no role is provided,it will use the default 'attendee
    });

    //check if user was created successfully and send a response
    if (user){
        //if creation is sucessful, respond with a 201 (created) status
        res.status(201).json({
          _id : user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          token : generateToken(user._id),

        //   user: {
        //     _id: user._id,
        //     name: user.name,
        //     email: user.email,
        //     role: user.role,
        //   },
        //   token: generateToken(user._id),
        });
    }else{
        //if some reason the user creation fails,send an error
        res.status(400);
        throw new Error('Invalid user data');
    }
});


// @desc    Authenticate a user & get token
// @route   POST /api/users/login
// @access  Public

const loginUser = asyncHandler(async (req,res) => {
    const { email ,password } = req.body;

    //finding the user in db by their email
    const user = await User.findOne({ email });

    //check if a user was found and if the password match.
    if (user && (await user.matchPassword(password))){
        //if authen is successful, send back the user's data
        res.status(200).json({
          _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id) ,

        //   user: {
        //     _id: user._id,
        //     name: user.name,
        //     email: user.email,
        //     role: user.role,
        //   },
        //   token: generateToken(user._id),
        });
    }else{
        //if its fails(authen)
        res.status(401);
        throw new Error('Invalid credentials');
    }
})

//exporting the controller fn so routes can use it.
module.exports = {
   registerUser,
   loginUser,
};

