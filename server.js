require("dotenv").config();
const express = require("express")
const cors = require('cors')
const authRoutes = require("./src/routes/auth.routes.js");
const transactionsRoutes = require('./src/routes/transactions.routes.js')
const dbConnect = require('./src/config/db.js')
const swaggerUi = require('swagger-ui-express');
const cookieParser = require('cookie-parser');

const app = express();



let swaggerDocument = {};
try{
  swaggerDocument = require('./swagger-output.json')
}catch(err){
  console.error('error loading swagger doc : ',err)
}




app.use(cookieParser());
app.use(cors());
app.use(express.json())
app.use(express.urlencoded({extended:true}));

const port = process.env.PORT || 3000;

app.use('/api-docs',swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/',(req,res)=>{
  res.send('server is running');
})

app.use('/api/auth',authRoutes);
app.use('/api/transactions',transactionsRoutes);
app.use('/api/wallet',require('./src/routes/wallet.routes.js'));



dbConnect();

app.listen(port,()=>{
  console.log(`server started at ${port}`);
  console.log(`swagger docs available at http://localhost:${port}/api-docs`);

})
