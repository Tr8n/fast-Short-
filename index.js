const express = require('express');
const app = express();
const { default: mongoose } = require('mongoose');
require('dotenv').config()

// Mongo DB Connections
mongoose.connect(process.env.DB_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
}).then(response=>{
    console.log('MongoDB Connection Succeeded.')
}).catch(error=>{
    console.log('Error in DB connection: ' + error)
});


// Middleware Connections
app.use(express.json())


// Routes
app.get('/', (req, res)=>{
    res.send('Welcome to URL Shortner API')
})
// Import Routes
const urlRoutes = require('./Routes/urlRoutes');
app.use('/api', urlRoutes);

// Connection
const PORT = process.env.PORT || 3000
app.listen(PORT, ()=>{
    console.log('App running in port: '+PORT)
})