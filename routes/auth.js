const express = require('express');
const User = require('../models/User');  //User  ko require kr lenge models m se
const passport = require('passport'); //q4
const router = express.Router(); //mini instance to use app.get and app.post as app is an instance of entire app so we can not export it




//this route is to just show the form of signup on site
router.get('/register', (req, res) => {
    res.render('auth/signup');      //auth k andr signup ko render krna h
})

//actually want to register a user in my DB
router.post('/register', async (req, res) => {
    try {

        let { email, password, username,role } = req.body;  //sarra data nikalana
        const user = new User({ email, username,role }) //naya user bn gya
        //now use register method n it is static method jisko schmea ya model pr directly apply kr skte h
        const newUser = await User.register(user, password); //yeh hume naya user create kr ke de rha h //user jo humne user bnaya h usko denge aur password jo form m diya h vo vala //and yeh db k saath kaam krega
        //res.send(newUser);//new user ko send k denge  
        // res.redirect('/login'); //iski jgh req.login krenge kyuki->
        //isme hum person ko register kr rhe h fir usko login page pr bejh rhe h aur fir se credentials daal rhe h and that is not the right way
        //mtlb person register ho toh vo automatically login bhi ho jaye
        //mtlb person pehle credentials bhar rha h ki m signup kr rha hu then signup krne k liye vo firse creadential bhar rha h ki m login k rha hu
        //jbki signup knre k baad login ka credentials dubara na bharemtln nye user ko sign up krte hi login vali functionality bhi mil jaye
        //nye user ko signup krte hi login bhi mil jaye .uske liye->
        req.login(newUser, function (err) { //it is a method.it accpets 2 arguments-1)konse user ko login krana h .2)callback function for eroor ko catch krne k liye
            if (err) { return next(err); }
            req.flash('success', 'Welcome ji,you are registerd sucessfully');
            return res.redirect('/products');
        });
    }
    catch(e){
        req.flash('error',e.message);
        return res.redirect('/signup');
    }
})

//to get login form(login.ejs ka route)
router.get('/login', (req, res) => {
    res.render('auth/login');      //login ka form bnaya
})

//to actually login via tha DB
router.post('/login',                  //q1
    passport.authenticate('local',       //q2 //using local stratgy
        {
            failureRedirect: '/login',  //fail hone pr firse login page pr
            failureMessage: true
        }),
    (req, res) => {                         //q3
        // console.log(req.user,"it is due to due to console.log(req,res)");
        req.flash('success', "welcome back");
        res.redirect('/products');

    })

//logout
router.get('/logout', (req, res, next) => {
    // ()=>{
    //     req.logout(); //always work inside callback function
    // }
    // //displaying msg
    // req.flash('success',"GoodBye Friend,see you again");
    // res.redirect('/login');  //vapas redirect to login ki pehle login kr fir tujhe ane dunga
    req.logout((err) => {
        if (err) { return next(err); }
        req.flash('success', 'Goodbye! See you again.');
        res.redirect('/login');
    });
})



//exporting this router.To use in app.js.
module.exports = router;