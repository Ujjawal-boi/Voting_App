const express = require('express');
const router = express.Router();

const user = require('./../models/user');

const {jwtAuthMiddleware  , generateToken} = require('./../jwt');

//POST route to add a new user
router.post('/signup' , async(req,res)=>{

      try{
            const data = req.body;

            // Create a new user document and store the data
            const newUser = new user(data);

            // save the user to the database
            const savedUser = await newUser.save();
            console.log('Saved to the database');

            const payload = {
                  id : savedUser.id 
            }

            const token = generateToken(payload);
            console.log("We got our token :  " + token);
            res.status(200).json({savedUser : savedUser , token:token});
      }
      catch(error){
            console.error('Error saving person');
            res.status(500).json({errror : 'Internal server error'});
      }
      

});

//Login routes
router.post('/login' , async (req,res)=>{
      
      try{
            // Extract the aadharCardNumber and password from request body
            const {aadharCardNumber , password} = req.body ;

            // Find the user by aadharCardNumber
            const user = await user.findOne({aadharCardNumber : aadharCardNumber});

            // If user does not exist or password does not match , return error
            if(!user || !(await user.comparePassword(password))){
                  return res.status(400).json({ error : "Invalid username or password"});
            }

            //If user exists and password matches --> generate token
            const payload = {
                  id: user.id
            }
            const token = generateToken(payload);
            
            res.json(token);
      }
      catch(err){
            console.error(err);
            res.status(500).json({error : "Internal Server Error"});
      }
})



//Profile route
router.get('/profile' , jwtAuthMiddleware , async(req,res)=>{

      try{
            const userData = req.user;
            const userId = userData.id;
            const user = await user.findById(userId);
            res.status(200).json(user);

      }
      catch(error){
            console.error('Error aagaya bhai');
            res.status(500).json({error : 'Internal server error'});
      }

});

// Change the user password 
router.put('/profile/password' , jwtAuthMiddleware, async (req ,res)=>{

      try{
            const userData = req.user;
            const userId = userData.id;
            // Extract new and current pass from request body
            const {currentPassword , newPassword} = req.body ;
            
            // Find the user by userId
            const user = await user.findById(userId);

            // If  password does not match  return error
            if(!(await user.comparePassword(currentPassword))){
                  return res.status(400).json({ error : "Invalid password"});
            }

            //Update the users password
            user.password = newPassword;
            await user.save();

            console.log("Password updated");
            res.status(404).json({message : "Pssword updated"});

      }
      catch(error){
            console.error('Error aagaya bhai');
            res.status(500).json({error : 'Internal server error'});

      }

});



module.exports = router ;