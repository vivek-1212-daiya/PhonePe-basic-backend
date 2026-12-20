const User = require('../models/user.model.js');
const Transaction = require('../models/transactions.model.js');
const bcrypt = require('bcryptjs');

/**
 * @description: add money to user wallet
 * @route: POST /api/wallet/add-money
 * @access: Private
 */
async function addMoney(req,res){
  try{
    const {amount,mpin} = req.body;
    const userId = req.user._id;

    if(!amount || amount <= 0){
      return res.status(400).json({message:"please provide valid amount"});
    }
    const user = await User.findById(userId);
    if(!user){
      return res.status(404).json({message:"user not found"});
    }
    user.balance += amount;
    await user.save();

    const transaction = await Transaction.create({
      sender: user._id,
      receiver: user._id,
      amount,
      types: 'ADD_MONEY',
      status: 'SUCCESS'
    });
    res.json({
      message:"money added successfully",
      transaction
    });
  }catch(err){
    console.error(`error in addMoney: `,err);
    res.status(500).json({message:'server error ', error: err.message});
  }

}


/**
 * @description: pay bill from user wallet
 * @route: POST /api/wallet/pay-bill
 * @access: Private
 */

async function payBill(req,res){
  try{
    const {amount,mpin,billerName} = req.body;
    const userId = req.user._id;

    if(!amount || amount <= 0){
      return res.status(400).json({message:"please provide valid amount"});
    } 

    if(!mpin){
      return res.status(400).json({message:"please provide mpin"});
    }
    const user = await User.findById(userId);
    if(!user){
      return res.status(404).json({message:"user not found"});
    }
    const isMpinMatch = await bcrypt.compare(mpin, user.mpin);
    if(!isMpinMatch){
      return res.status(401).json({message:"invalid mpin"});
    }
    if(user.balance < amount){
      return res.status(400).json({message:"insufficient balance"});
    } 
    user.balance -= amount;
    await user.save();
    const transaction = await Transaction.create({
      sender: user._id,
      receiver: user._id,
      amount,
      billerName,
      types: 'BILL_PAYMENT',
      status: 'SUCCESS'
    });
    res.json({
      message:"bill paid successfully",
      transaction
    });
  }catch(err){
    console.error(`error in payBill: `,err);
    res.status(500).json({message:'server error ', error: err.message});
  }
}


module.exports = {addMoney, payBill};