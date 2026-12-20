const express = require('express')
const router = express.Router()
const {authUserMiddleware} = require('../middlewares/auth.middleware.js')
const {payBill, addMoney} = require('../controllers/wallet.controllers.js')

router.post('/pay-bill',authUserMiddleware,payBill)
router.post('/add-money',authUserMiddleware,addMoney)

module.exports = router;

