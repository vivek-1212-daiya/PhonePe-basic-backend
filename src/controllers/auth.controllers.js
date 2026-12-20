const userModel = require("../models/user.model.js");
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken");


const generateToken = (id) => {
  return jwt.sign({id}, process.env.JWT_SECRET,{expiresIn:'7d'});
}

async function registerUser(req,res){
  try{
    const {name,email,phone,password} = req.body;

    if(!name || !email || !phone || !password){
      return res.status(400).json({messge:"please provide all fields"});
    }

    let user = await userModel.findOne({$or : [{email},{phone}]});
    if(user){
      return res.status(400).json({message:"user already exists"});
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password,salt);
    const sanitizedname = email.toLowerCase();
    const upiId = `${sanitizedname.split('@')[0]}@phonepe`;

    const userCreated = await userModel.create({
      name,
      email,
      phone,
      upiId,
      password:hashedPassword
    });



    if(userCreated){

      const token =generateToken(userCreated._id);
      res.cookie("token",token);

      res.status(201).json({
        _id: userCreated._id,
        name:userCreated.name,
        email:userCreated.email,
        phone:userCreated.phone,
        upiId:userCreated.upiId,
        balance:userCreated.balance,
        token:token
        
      });
    }else{
      res.status(400).json({message:"invalid user data"});
    }
    
  }catch(err){
    console.error(`error in registerUser: `,err);
    res.status(500).json({message:'server error ', error: err.message});
  }
}

async function loginUser(req,res){

  const {email, password} = req.body;

  if(!email || !password){
    return res.status(400).json({message:"please provide email and password"});
  }

  try{
    const user = await userModel.findOne({email});
    if(!user){
      return res.status(401).json({message:"invalid email or password"});
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch){
      return res.status(401).json({message: "invalid email or password"});
    }
      const token =generateToken(user._id);
      res.cookie("token",token);
    res.json({
      _id:user._id,
      name:user.name,
      email:user.email,
      phone:user.phone,
      upiId:user.upiId,
      balance:user.balance,
      token
    })
  }catch(err){
    res.status(500).json({message:'server error',error: err.message});
  }

}

async function setUpMpin(req,res){

  const {mpin} = req.body;

  if(!mpin || mpin.length!==4){
    return res.status(400).json({message:"please provide a valid 4-digit mpin"})
  }

  const salt = await bcrypt.genSalt(10);
  const hashedMpin = await bcrypt.hash(mpin,salt);

  const user = await userModel.findByIdAndUpdate(req.user._id,{mpin:hashedMpin},{new:true});
  if(user){
    res.json({message:'MPIN set successful',setUpMpin})
  } else{
    res.status(400).json({messsage:'failed to set mpin'});
  }

}


async function getUserProfile(req,res){
  const user =await userModel.findById(req.user._id).select('-password -mpin');
  if(user){
    res.json(user);
  }else{
    res.status(404).json({message:'user not found'});
  }
}


module.exports = {registerUser,
  loginUser,
  setUpMpin,
  getUserProfile
};