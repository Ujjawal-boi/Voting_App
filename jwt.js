const jwt = require('jsonwebtoken');

const jwtAuthMiddleware = (req,res,next)=>{

      // Extract the jwt token from the request headers

      const token = req.headers.authorization.split(' ')[1];
      if(!token) return res.status(401).json({error : "Unauthorized"});

      try{
            // Verify the JWT token
           const decoded =  jwt.verify(token , process.env.JWT_SECRET);

           //Attach user information to the request object
           req.user = decoded ;
           next();
      }
      catch(err){
            console.error(err);
      }

}

//Function to generate jwt token...userData is payload here
const generateToken = (userData)=>{

      //Generate a new token using user data
      return jwt.sign(userData , process.env.JWT_SECRET );
}

module.exports = {jwtAuthMiddleware  , generateToken};