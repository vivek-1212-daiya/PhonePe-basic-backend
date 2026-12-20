const swaggerAutogen = require('swagger-autogen')();

const doc = {
  info:{
    title:'phonepay',
    description:'phonepay api docs'
  },
  host:'localhost:3000',
  schemes:['http'],
    securityDefinitions: {
        BearerAuth: {
            type: 'apiKey',
            name: 'Authorization',
            in: 'header',
            description: 'Enter: Bearer <JWT_TOKEN>'
        }
    }
};

const outputFile = './swagger-output.json';
const endpointsFiles = ['./server.js'];

swaggerAutogen(outputFile,endpointsFiles,doc);



