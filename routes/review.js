const express=require('express');
const router=express.Router(); //mini instance to use app.get and app.post as app is an instance of entire app so we can not export it
const Product=require('../models/Product'); //to use product model
const Review=require('../models/Review'); //to use review model
const {validateReview} = require('../middleware'); //importing middleware for validation


//route to handle review form submission
//id is url parameter jisko hum :id se define krte h
//async await is used bcoz we are using mongoose methods which return promises

router.post('/products/:id/review',validateReview,async(req,res)=>{
    try{
    //id of the product jiske liye review krna h.and yeh id url m hi h aur url m se id nikalni h toh req.params use krenge.And id is created by Express from the URL parameter :id in your route definition.
    let {id}=req.params;
    //destructuring req.body to get rating n comment
    let {rating,comment}=req.body;
    
    //first find the product by id
    const product=await Product.findById(id);

    //after finding the product , create a new review object
    const review=new Review({rating,comment});

    //jo product find kiya h iske andr jo product k reviews ka array hai usme daal denge /push kr denge nye bnaye huye review ko
    product.reviews.push(review);

    //save the review
    await review.save();
    //save the product with the new review
    await product.save();

    //flash message set kr denge
    req.flash('success','Review added successfully'); //flash message set kr denge

    res.redirect(`/products/${id}`); //redirect kr denge product ki detail page pr jaha se review form submit kiya tha
    }
    catch(e){
        res.status(500).render('error',{err:e.message});//500 means server side error
    }
})


//exporting this router.To use in app.js.
module.exports=router;