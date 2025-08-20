const express = require('express');
const router = express.Router();
const user = require('../models/user');
const candidate = require('../models/candidate');

const {jwtAuthMiddleware  , generateToken} = require('../jwt');



const checkAdminRole = async (userId) => {
  try {
     const foundUser = await user.findById(userId); // Use your Mongoose model here
     if (foundUser.role === 'Admin'){ // check case sensitivity
      return true;
    }
   }
    catch(error){
      return false ;
    }
};

//POST route to add a new candidate
router.post('/' ,jwtAuthMiddleware, async(req,res)=>{

      try{
            if(! await checkAdminRole(req.user.id)){
                  console.log("Decoded user from token:", req.user);
                  return res.status(403).json({message : "User does not have admin role"}); 
            }

            //Assuming the request body contains the candidate data
            const data = req.body;

            // Create a new candidate document and store the data
            const newCandidate = new candidate(data);

            // save the candidate to the database
            const savedCandidate = await newCandidate.save();
            console.log('Saved to the database');
            res.status(200).json({savedCandidate : savedCandidate});
            
      }
      catch(error){
            console.error('Error saving candidate');
            res.status(403).json({errror : 'Internal server error'});
      }
      

});


// Change the candidate password 
router.put('/:candidateID' , jwtAuthMiddleware, async (req ,res)=>{

      try{

            if(! await checkAdminRole(req.user.id)){
                  return res.status(404).json({message : "user is not admin"});
            }


            //Extract the id from the url parameter
            const candidateID = req.params.candidateID;
            //Updated data for the candidate
            const updatedCandidateData = req.body ;

            const response = await candidate.findByIdAndUpdate(candidateID , updatedCandidateData , {
                  new : true ,
                  runValidators : true 
            })

            if(!response){
                  return res.status(404).json({error : "candidatedoc not found"});
            }
            console.log("candidatedoc data updated");
            res.status(403).json(response);

      }
      catch(error){
            console.error('Error aagaya bhai');
            res.status(500).json({error : 'Internal server error'});

      }

});


router.delete('/:candidateID' , jwtAuthMiddleware ,  async (req ,res)=>{

      try{

            if(!await checkAdminRole(req.user.id)){
                  return res.status(404).json({message : "user is not admin"});
            }


            //Extract the id from the url parameter
            const candidateID = req.params.candidateID;
;

            const response = await candidate.findByIdAndDelete(candidateID );

            if(!response){
                  return res.status(404).json({error : "candidatedoc not found"});
            }
            console.log("candidatedoc Deleted");
            res.status(403).json(response);

      }
      catch(error){
            console.error('Error aagaya bhai');
            res.status(500).json({error : 'Internal server error'});

      }

});

// lets start voting
router.post('/vote/:candidateID' , jwtAuthMiddleware , async (req,res)=>{

      // no admin can vote
      // user can only vote once

       const candidateID = req.params.candidateID ;
       const userId = req.user.id;

      try{

            //Find the candidate document with the specified candidateID
            const candidatedoc = await candidate.findById(candidateID);
            if(!candidatedoc){
                  return res.status(404).json({message : "No Candidate found"});
            }

            const voter = await user.findById(userId);
            if(!voter){
                  return res.status(404).json({message : "No Voter/User found"});
            }

            if(voter.isVoted){ // If user has already voted it cant vote again
                 return res.status(400).json({message : "You have already voted"});
            }
            if(voter.role == 'Admin'){
                 return  res.status(403).json({message : "Admin cant vote"});
            }

            //Update the candidate document to record the vote
            candidatedoc.votes.push({user : userId});
            candidatedoc.voteCount++;

            await candidatedoc.save();

            // update the user document 
            voter.isVoted = true ;
            await voter.save();

            res.status(200).json({message : "Voted successfully"});
      }
      catch(error){
            console.error('Error aagaya bhai');
            res.status(500).json({error : 'Internal server error'});
      }

})

//vote count
router.get('/vote/count' , async (req,res)=>{

      try{
            //Find all candidates and sort them by voteCount in descending order
            const candidates = await candidate.find().sort({voteCount : 'desc'});

            //Map the candidates to only return their name and voteCount
            const record = candidates.map((data)=>{
                  return {
                        party : data.party ,
                        count : data.voteCount
                  }
            });

            return res.status(200).json(record);
      }
      catch(error){
          console.error('Error aagaya bhai');
          res.status(500).json({error : 'Internal server error'});  
      }
});



module.exports = router ;