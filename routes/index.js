var express = require('express');
var router = express.Router();
const Users = require('../models/users');

router.get('/', async function (req, res, next) {
    // Your code goes here
    try{
       const data = await Users.find();
       res.render('index', { title: 'Users', users: data });
    }catch (error) {  
        console.error(error);
        res.send('Error');
    }
    
    
  });
module.exports = router;
