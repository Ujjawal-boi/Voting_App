const express = require('express');
const app = express();
const db = require('./db');

require('dotenv').config();


const bodyParser = require('body-parser');
app.use(bodyParser.json());

//Import the router files
const userRoutes = require('./routes/userRoutes');
const candidateRoutes = require('./routes/candidateRoutes');

//Use the routers
app.use('/user' , userRoutes);
app.use('/candidate' , candidateRoutes);


//const PORT = process.env.PORT || 3000;
app.listen(3000 , ()=>{
      console.log("Listening at port 3000");
});

