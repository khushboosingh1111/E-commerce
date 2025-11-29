const express=require('express');
const router=express.Router();
//route hit krne se pehle person logged in bhi ho--uske liye require krenge
const {isLoggedIn} = require('../middleware');
const Product = require('../models/Product');
const User = require('../models/User');


//route to see the cart
router.get('/user/cart',isLoggedIn,async(req,res)=>{  //aur cart dekhne k liye bhi person logged in hona chahiye useke liye use middleware isLoggedIn
    //user ko find krenge by jo currently person logged h uski id se
    let user=await User.findById(req.user._id).populate('cart'); //jb sari cheez chahiye toh populate krakr ayengi
    //dekhne k liye cart ka ek nya page bnana pdega toh res ko render kr denge cart folder k ander cart.ejs m ..and iske saath ek user bejhnge
    res.render('cart/cart',{user});

})




//actually adding the product to the cart
router.post('/user/:productId/add',isLoggedIn,async(req,res)=>{   //post req kyuki database k andr chnge krana hai .use middleware of isLoggedin taki vo person logged in h ya nhi uske liye
    ///user/:productId/add yeh route hit hone pr product ki id mil jayegi params m se
    let {productId} = req.params; //isse product ki id mil rhi
    //to get current user ki id
    let userId=req.user._id;
    //ab is product ko find krenge
    let product=await Product.findById(productId);

    //ab ese hi user bhi find krenge
    let user=await User.findById(userId);
    //ab yeh jo user mila h iske andr iski cart bhi hoga usme product ko push kr do
    user.cart.push(product);
    //user ko save kraynege ek baar
    await user.save();
    //iske baad user ki cart ko redirect kra du
    res.redirect('/user/cart');

})  



module.exports=router;