
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        name:{
            type: String,
            required: [true , 'Please provide  your name'],
        },

        email:{
            type: String,
            required: [true , 'Please provide your email'],
            unique:true,
            match:[
                /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,'Please provide a valid email address',
            ],
        },

        password:{
            type:String,
            required:[true,'Please provide a password'],
        },

        role:{
            type:String,
            required:true,
            enum : ['attendee' , 'organizer'],
            default: 'attendee',
        },
    },
    {
        timestamps:true
    }
);

// adding the mongoose pre-save middleware hook - this fn will run right before a document is saved to the database - using standard fn declaration here ,not arrow fn,beacuse we need access to the 'this' keyword,which refers to the document being saved.

userSchema.pre('save', async function(next){
    //check if the password field was modifield
    if (!this.isModified('password')){
        return next();
    }

    // gernerate the salt
    const salt = await bcrypt.genSalt(10); //genSalt creates a salt with a cost factor of 10.

    // then , hash the plain-text password with the salt
    this.password = await bcrypt.hash(this.password , salt);

    //calling next() to proceed with the save operation
    next();
});

// add an instance method to the schema to compare passwords
userSchema.methods.matchPassword = async function (enteredPassword){
    return await bcrypt.compare(enteredPassword , this.password); //this.password - this takes the plain-text password from login attempt and the stored hashing -this return a boolean : 'true or false'
}


module.exports = mongoose.model('User' , userSchema)
