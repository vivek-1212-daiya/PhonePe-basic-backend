const mongoose = require('mongoose');
const dns = require('dns');

async function dbConnect(){
  try{
    await mongoose.connect(process.env.MONGO_URI);
    console.log("mongodb connected");
  }catch(error){
    if (error.code === 'ECONNREFUSED' && error.syscall === 'querySrv') {
      console.warn('Atlas SRV lookup failed; retrying with public DNS resolvers');
      dns.setServers(['1.1.1.1', '8.8.8.8']);

      try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("mongodb connected");
        return;
      } catch (retryError) {
        console.error('error connecting to mongodb: ', retryError);
        process.exit(1);
      }
    }

    console.error('error connecting to mongodb: ',error);
    process.exit(1);
  }
}

module.exports = dbConnect;