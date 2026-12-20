const Transaction = require('../models/transactions.model');
const User = require('../models/user.model');
const bcrypt = require('bcryptjs');




/**
 * @description: sends money from one user to another
 * @route: POST /api/transactions/send
 * @access: Private
 */

const sendMoney = async (req, res) => {
  try {
    const { amount, phone,mpin } = req.body;
    const senderId = req.user._id;

    if(!mpin){
      return res.status(400).json({message:"please provide mpin"});
    }

    if(amount <= 0){
      return res.status(400).json({message:"amount should be greater than 0"});
    }

    const sender = await User.findById(senderId);
    if (!sender) {
      return res.status(404).json({ message: 'Sender not found' });
    }
    const isMpinMatch = await bcrypt.compare(mpin, sender.mpin);
    if(!isMpinMatch){
      return res.status(401).json({message:"invalid mpin"});
    }

    const receiver = await User.findOne({ phone });
    if (!receiver) {
      return res.status(404).json({ message: 'Receiver not found' });
    }

    if (sender.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }
    sender.balance -= amount;
    receiver.balance += amount;

    await sender.save();
    await receiver.save();

    const transaction = await Transaction.create({
      sender: sender._id,
      receiver: receiver._id,
      amount,
      types: 'TRANSFER',
      status: 'SUCCESS'
    });

    res.status(200).json({
      message: 'Transaction successful',
      transaction,
    });

  } catch (error) {
    console.error('Error sending money:', error);
    res.status(500).json({ message: 'Server error', error: error.message });

  }

};

/**
 * @description: gets transaction history for a user
 * @route: GET /api/transactions/history
 * @access: Private
 */

const getTransactionHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const transactions = await Transaction.find({
      $or: [{ sender: userId }, { receiver: userId }],
    }).populate('sender', 'name email phone').populate('receiver', 'name email phone').sort({ createdAt: -1 });

    res.status(200).json({ transactions });

  } catch (error) {
    console.error('Error fetching transaction history:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  sendMoney,
  getTransactionHistory
};









