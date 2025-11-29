



const Product = require('./models/Product');
const {productSchema, reviewSchema} = require('./schema.js');


//create middleware for validating product
const validateProduct = (req,res,next)=>{
    let{name,img,price,desc}=req.body;

    //validating using joi
    let {error}=productSchema.validate({name,img,price,desc});
    if(error){
        return res.render('error');
    }
    next();
}

//create middleware for validating review
const validateReview = (req,res,next)=>{
    let{rating,comment}=req.body;   
    //validating using joi
    let {error}=reviewSchema.validate({rating,comment});
    if(error){
        return res.render('error');
    }
    next();
}

//note-> middleware m next() tabhi call hoga jb validation pass ho jayega agr error aaya toh next() call nhi hoga n direct error page pr chala jayega
//agr next() call ho jata h toh agla middleware ya route handler call ho jata h
//agr error aata h toh hum error page pr redirect kr denge
//yeh middleware hum routes m use krenge jaha bhi product ya review create ya update kr rhe h
//like post /products , patch /products/:id , post /products/:id/reviews
//agr hum chahte h ki yeh middleware sirf post /products m hi use ho toh hum isse waha hi import krke use kr skte h

// note2-> agr hum chahte h ki yeh middleware har jagah use ho toh hum ise app.js m import krke app.use() kr skte h but isse har request pr yeh middleware call hoga jo ki sahi nhi hoga isliye hum ise sirf un routes m hi use krenge jaha zarurat ho
//jaise ki post /products , patch /products/:id , post /products/:id/reviews
//iske alawa hum ise app.js m bhi use kr skte h agr hum chahte h ki har request pr yeh middleware call ho jese ki logging ya authentication k liye krte h
//but yaha hum ise sirf un routes m hi use krenge jaha zarurat ho

//note by me->if the input is valid then error will be undefined and next() will be called to proceed to the next middleware or route handler
//if the input is invalid then error will contain the validation error details and we will render the error page


//middleware to add check if person logout then dont be able to see products
const isLoggedIn = (req,res,next)=>{
    //agr person logged in nhi h toh flash msg dikha do
    if(!req.isAuthenticated()){   //method to check wheter a person is login or not.ayr yeh property req k object k saath use hota h
        req.flash('error','Please Login first!');
        return res.redirect('/login');  //yhi se return krdo iss case m next() nhi chlayenge aur login page pr aa jaynege
    }
    next();

}

//middleware for checking person is seller or not.and next is a callback function.agr apka criteria fulfull hota h toh next pr jata .return krane pr next pr nhi jata h
//agr aap authenticate ho gye toh next mtlb agle step pr chle jao.aur agla kaam krlo.
const isSeller=(req,res,next)=>{
    //agr user k pass role nhi h toh usse ager na jane du
    if(!req.user.role){          //agr koi role nhi h bychance koi hack krke ghus toh access na mile
        req.flash('error','You donot have the Permission to do that');
        return res.redirect('/products');
    }
    else if(req.user.role !=='seller'){ //agr seller nhi h toh access na mile
        req.flash('error','You donot have the Permission to do that');
        return res.redirect('/products');
    }
    next();
}


//middleware for ky vo person author h ya nhi.taki product or author ki id match krke same person hi apna product delete kr paye...
const isProductAuthor=async(req,res,next)=>{
    //agr koi person product dlt kr rha h toh dlt uski id se hoga
    //sbse pehle we need product id konse product ko dlt krna h.
    let {id}=req.params; //product ki milegi isse
    //ab iski mdad se pura product find kr skte h
    let product=await Product.findById(id); //this will give me the entire product
    //now is product k andr se apna author nikalenge
    //author ki id ko product ki id se compare-->
    if(!product.author.equals(req.user._id)){   //to comapre 2 object ids we have an method ->"equals"
        req.flash('error','You donot have the Permission to do that.you are Not the authorised user');
        return res.redirect('/products');
    }
    next();

}



//ab hum iske export krenge taki ise routes m use kr ske
module.exports={isProductAuthor, isSeller, isLoggedIn, validateReview, validateProduct};

