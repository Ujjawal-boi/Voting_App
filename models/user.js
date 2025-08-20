const mongoose = require('mongoose');
const bcrypt = require('bcrypt');


// Define the user schema

const userSchema = new mongoose.Schema({
      name:{
            type : String , 
            required : true
      },
      age:{
            type : Number,
            required:true
      },
      mobile:{
            type : Number
      },
      email:{
            type : String ,
            unique : true
      },
      address:{
            type : String,
            required : true
      },
      aadharCardNumber :{
            type : String,
            required:true,
            unique : true
      },
      password:{
            required:true,
            type:String
      },
      role :{
            type : String,
            enum :['Voter' , 'Admin'],
            default : 'Voter'
      },
      isVoted:{
            type : Boolean,
            default : false
      }
});

userSchema.pre('save' , async function(next){

      const user = this ;

      // hash the password only if it is modified (or is new)
      if(!user.isModified('password')) return next();

      try{
            //salt generation
            const salt = await bcrypt.genSalt(10);

            // hash password 
            const hashedPassword = await bcrypt.hash(user.password , salt );

            //Override the plain password with the hashed one
            user.password = hashedPassword ;

            next();
      }
      catch(error){
            return next(error);
      }
});

userSchema.methods.comparePassword = async function(candidatePassword){

      try{

            // Use bcrypt to compare the provided password with the hashed password
            const isMatch = await bcrypt.compare(candidatePassword , this.password);
            return isMatch ; 
      }     
      catch(err){
            throw err ;
      }
};

//Create user model
const user = mongoose.model('user' , userSchema);
module.exports = user ;

      


