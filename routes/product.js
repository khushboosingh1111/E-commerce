const express=require('express');
const Product=require('../models/Product');   //import/requier krna product.js se taki product k andr se data ko fetch kr ske
const Review = require('../models/Review');
const router=express.Router(); //mini instance to use app.get and app.post as app is an instance of entire app so we can not export it
const {validateProduct,isLoggedIn,isSeller,isProductAuthor} = require('../middleware'); //importing middleware for validation //we will use it when we create a new product or update a product

//to show all products ka route  //index route
router.get('/products',isLoggedIn,async(req,res)=>{
    try{
        let products=await Product.find({});
        res.render('products/index',{products});//showing products 
    }
    catch(e){
        res.status(500).render('error',{err:e.message});//500 means server side error
    }
})

//to show form for the new product  //new route
router.get('/product/new',isLoggedIn,(req,res)=>{     //product ki jgh kuch bhi likh skte like chimkandi pr humne restfull tabel ki vjh se likha h 
    try{
        res.render('products/new');
    }
    catch(e){
        res.status(500).render('error',{err:e.message});//500 means server side error
    }
})

// to actually add/create the new product in db //create route
router.post('/products', validateProduct , isLoggedIn , isSeller ,async(req,res)=>{
    try{
        let {name,img,price,desc} = req.body;  //destructuring
        await Product.create({name,img,price,desc,author:req.user}); //creating new product in database
        req.flash('success','Product added successfully');
        res.redirect('/products'); //after creating new product redirect to all products page.response ko redirect krenge
    }
    catch(e){
        res.status(500).render('error',{err:e.message});//500 means server side error
    }
})


//to show details of a particular product //show route
router.get('/products/:id',isLoggedIn,async(req,res)=>{
    try{
        let {id}=req.params;     //req krenge id.we will get from req k params m se n destructuring krenge.

        //id milne k baad usse db m dhunge by find by id
        let foundproduct=await Product.findById(id).populate('reviews');     //populate krnne se hum reviews k andr jo id store kr rhe h unse actual review ka data le skte h
        
        //ab foundproduct ko render krna hoga/dikhana hoga
        res.render('products/show',{foundproduct,msg:req.flash('msg')}); //msg k andr flash message milega agr koi h toh
    }
    catch(e){
        res.status(500).render('error',{err:e.message});//500 means server side error
    }
})


//form to edit the product //edit route
router.get('/products/:id/edit',isLoggedIn,async(req,res)=>{
    try{
        let {id}=req.params;     //req krenge id.we will get from req k params m se n destructuring krenge.

        //id milne k baad usse db m dhunge by find by id
        let foundproduct=await Product.findById(id);

        //ab foundproduct ko render krna hoga/dikhana hoga
        res.render('products/edit',{foundproduct});
    }
    catch(e){
        res.status(500).render('error',{err:e.message});//500 means server side error
    }
})



//to actullay edit the data in db //update route
router.patch('/products/:id',isLoggedIn,async(req,res)=>{
    try{
        let {id}=req.params;     //req krenge id.we will get from req k params m se n destructuring krenge.

        let {name,img,price,desc}=req.body; //destructuring
        await Product.findByIdAndUpdate(id,{name,img,price,desc}); //id k basis pr db m usse dhundenge n req.body m se data lenge n update krdenge
        //flash message set kr denge
        req.flash('success','Product edited successfully'); //flash message set kr denge


        res.redirect(`/products/${id}`); //after updating redirect to that particular product page
        // /products/${id} path to see that particular product and as we are evaluating id so we use backtick.
    }
    catch(e){
        res.status(500).render('error',{err:e.message});//500 means server side error
    }
})


//simple way to dlt a product with reviews but not the best way
//delete route to delete a particular product
router.delete('/products/:id',isLoggedIn,isProductAuthor,async(req,res)=>{
    try{
        let {id}=req.params;     //req krenge id.we will get from req k params m se n destructuring krenge.
        
        //product ko dlt krne se pehle we can find product n products k andr se uske reviews ko bhi dlt kr skte h taki db m unnecessary data na rahe.i.e products m jakr reviews ka array hatana hai
        // const product=await Product.findById(id); //id milne k baad usse db m dhunge by find by id

        // for(let id of product.reviews){  //product k andr se reviews ko lenge n uske andr se ek ek krke id lenge
        //     await Review.findByIdAndDelete(id); //us id k basis pr review ko dlt krdenge
        // }

        //id lane k baad usse db m dhunge by find by id n delete krdenge
        await Product.findByIdAndDelete(id); //id k basis pr db m usse dhundenge n delete krdenge.//iss method ki vjh se hi humara middleware chl paa rha h.
        req.flash('success','Product deleted successfully');
        res.redirect('/products'); //after deleting redirect to all products page
    }
    catch(e){
        res.status(500).render('error',{err:e.message});//500 means server side error
    }
})




//export krna hoga taki app.js m use kr ske
module.exports=router;

