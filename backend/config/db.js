
const mongoose = require('mongoose');

//async function to connect db
const connectDB = async () => {
    // use try-catch block to handle connection errors
    try{
        //attempt to connect to mongodb using URI from .env
        const conn = await mongoose.connect(process.env.MONGO_URI);

        console.log(`Mongodb connected: ${conn.connection.host}`);
        
    }catch(error){
        console.error(`Error: ${error.message}`);
        
        process.exit(1);
    }
};

module.exports = connectDB;