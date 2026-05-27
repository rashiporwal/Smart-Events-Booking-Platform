
const express = require('express');
require('dotenv').config();
const cors = require('cors');
const connectDB = require('./config/db');

const userRoutes = require('./routes/userRoutes');
const eventRoutes = require('./routes/eventRoutes');
const orderRoutes = require('./routes/orderRoutes');

const uploadRoutes = require('./routes/uploadRoutes');
const { errorHandler } = require("./middleware/errorMiddleware");
const app = express();

app.use(express.json()); //this middleware parse the json request bodies

const PORT = process.env.PORT || 5000;

//connect db
connectDB();

app.use(cors());

app.get('/' , (req,res) => {
    res.send('API is running');
});


app.use('/api/users', userRoutes); //mount the user routes on this path

//mount the event routes on  this path
app.use('/api/events' , eventRoutes);

app.use('/api/orders' , orderRoutes);

app.use('/api/upload' , uploadRoutes);


app.use(errorHandler);


app.listen(PORT , ()=>{
    console.log(`Server is running in development mode on port ${PORT}`);
})