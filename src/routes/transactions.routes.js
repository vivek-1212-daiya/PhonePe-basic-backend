const express = require('express')
const router = express.Router()
const {authUserMiddleware} = require('../middlewares/auth.middleware')
const {sendMoney,getTransactionHistory} = require('../controllers/transactions.controllers.js')



router.post('/send',authUserMiddleware,sendMoney)
router.get('/history',authUserMiddleware,getTransactionHistory)



module.exports = router;



