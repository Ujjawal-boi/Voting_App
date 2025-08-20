const mongoose = require('mongoose');
require('dotenv').config();

//Define MongoDB url
const mongoURL = 'mongodb://localhost:27017/Voting';
//const mongoURL = process.env.dbURL;

// Set up MongoDB connection
mongoose.connect(mongoURL);

//Mongoose basically maintains a default connection object to represent the MongoDB connection
const db = mongoose.connection;

//Define event listeners
db.on('connected',()=>{
      console.log("Connected Successfully");
});
db.on('disconnected',()=>{
      console.log("Disconnected");
});
db.on('error',()=>{
      console.log("Error");
});

module.exports = db ;








