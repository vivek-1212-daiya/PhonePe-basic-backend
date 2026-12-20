const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model.js');


async function authUserMiddleware(req,res,next){
 
  const token = req.headers.authorization?.split(' ')[1]||req.cookies?.token;

  if(!token){
      return res.status(404).json({
        message:"invalid token or token not found"
      })
    } 

  try{

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await userModel.findById(decoded.id).select('-password');
    next();
  }catch(err){
    res.status(401).json({
      message:"not authorised, token failed"
    });
  }
}


module.exports = {authUserMiddleware};
