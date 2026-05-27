
const express = require("express");
const multer = require("multer");
const { uploadImage } = require("../controllers/uploadController");
const { protect, organizer } = require("../middleware/authMiddleware");

const router = express.Router();

//configure multer to store files in memory
const storage = multer.memoryStorage();

const upload = multer({ 
    storage: storage ,
    //adding a file size limit (5MB) to prevent abuse.
    limits: {  fileSize : 5 * 1024 * 1024  },
    fileFilter : (req, file ,cb) => {
        if (file.mimetype.startsWith('image/')){
            cb(null , true);
        }else{
            cb(new Error('Not an image! Please upload an image file.'),false); //for rejecting the file
        }
    } ,

});


//Define the upload route
router.post('/' , protect , organizer , upload.single('image') , uploadImage);


module.exports = router;