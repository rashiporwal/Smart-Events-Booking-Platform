
// import { v2 as cloudinary } from 'cloudinary';
const cloudinary = require('../config/cloudinaryConfig');
const asyncHandler = require('express-async-handler');




// @desc    Upload an image
// @route   POST /api/upload
// @access  Private/Organizer

const uploadImage = asyncHandler(async (req,res) => {
    //check if multer has processed a file.
    if (!req.file){
        res.status(400);
        throw new Error('No image file uploaded.');
    }
    console.log("Upload route hit, file:", req.file);


    //logic : for uploading the file buffer to cloudinary
    const result = await new Promise((resolve , reject) => {
        //upload_stream takes a callback and an options object.
        const upload_stream = cloudinary.uploader.upload_stream(
            {
                folder : 'event-ticketing', //uploading storage container in a cloud
                resource_type : 'auto', //auto detect the file type
            },
            (error ,result) => {
                if (error){
                    //If cloudinary returns an error,we reject the promise.
                    reject(new Error(error.message));
                }else{
                    console.log("cloudinary result:" ,result);
                    
                    resolve(result);
                }
            }
        );
        upload_stream.end(req.file.buffer);
    });

    //send the successful response back to the client
    res.status(201).json({
        message: 'Image uploaded successfully.',
        imageUrl : result.secure_url,
    });
});

module.exports = {
    uploadImage,
};