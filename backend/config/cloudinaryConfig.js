const dotenv = require('dotenv');                                         
const cloudinary = require('cloudinary').v2;

dotenv.config();

//configure the cloudinary sdk with the credentials from your .env file

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure:true, //this ensures that the URLS returned are HTTPS
});

module.exports = cloudinary;