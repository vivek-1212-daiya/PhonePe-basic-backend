const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  sender:{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  receiver:{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  amount:{
    type: Number,
    required: true
  },
  billerName:{
    type: String,
  },
  types:{
    type: String,
    enum:['TRANSFER','ADD_MONEY','BILL_PAYMENT','WITHDRAW'],
    required: true
  },
  status:{
    type: String,
    enum:['PENDING','SUCCESS','FAILED'],
    default:'PENDING'
  }
},{timestamps:true});


module.exports = mongoose.model('transaction', transactionSchema);