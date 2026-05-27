const jwt = require('jsonwebtoken');

const asyncHandler = require('express-async-handler');

const User = require('../models/userModel');

//first middleware - protect to ensure a user is logged in
const protect = asyncHandler(async (req,res , next) => {
    let token;
    //check for the token in the authorization header
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ){
        try {
          //Extract the token from the header
          token = req.headers.authorization.split(" ")[1];

          //verify the token
          const decoded = jwt.verify(token, process.env.JWT_SECRET);

          //Get the user from db using ID from decoded to token
          req.user = await User.findById(decoded.id).select("-password");
          next();
        } catch (error) {
          console.error(error);
          res.status(401);
          throw new Error("Not authorized , token failed");
        }
    }

    //if there's no token at all,send an error
    if(!token){
        res.status(401);
        throw new Error('Not authorized, no token');
    }
}

    
);


//second middleware - organizer to ensure a logged-in user has specific permission -- this is chaining middleware not called nested.
const organizer = (req,res , next) => {
    if (req.user && req.user.role.toLowerCase() === 'organizer'){
        //if the user is an organizer,calling next() to pass control to the next fn(the controller)
        next();
    }else{
        //if the user is not an organizer (or req.user missing),then it will send error response.
        res.status(403);
        throw new Error('Not authorized as an organizer');
    }
};


module.exports = { protect ,organizer };