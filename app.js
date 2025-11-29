
//creating a basic server !
const express=require('express')
const app=express();

//jo seed kiya h data initial data jo dala h usko import krenege
const seedDB=require('./seed')

//route m se product ko import/require krna
const productRoutes=require('./routes/product')

//ejs mate ko require krna
const ejsMate=require('ejs-mate');

//method-override ko require krna(to use put n delete request from form).
const methodOverride=require('method-override');
//yeh  form se aane wale hr ek incoming request ko handle kre.
app.use(methodOverride('_method'));  //unerscore _method is must//_method is a key jo hum form k action m bhejenge //iski mddad se hum put n delete request bhejenge form se



//review routes ko require krna
const reviewRoutes=require('./routes/review');

//for flash messages
const flash=require('connect-flash');

//for session
const session=require('express-session');

//auth route ko require krna
const authRoutes=require('./routes/auth');  //p.3


//for passport
const passport=require('passport');      //p.1

//for passport local strategy
const LocalStrategy=require('passport-local');  //p.2

//cartroute ko require krna
const cartRoutes=require('./routes/cart');

//for User.js from models
const User=require('./models/User');    

// for databases
const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/shopping-khushboo-app')
.then(()=>{
    console.log("DB connected sucessfully");
})
.catch((err)=>{
    console.log("DB error");
    console.log(err);
})


const path=require('path');

//using ejs mate
app.engine('ejs',ejsMate);  //ejs mate ko use krna h as a view engine

// joining path
app.set('view engine','ejs');  //mtlb apka view engine ejs extension ki/ejs type ki files ko dekh rha /read kr h
//for views folder
app.set('views',path.join(__dirname,'views'));
//for public folder
app.use(express.static(path.join(__dirname,'public')));



//PASSPORT----->
// use static authenticate method of model in LocalStrategy                       //copy from doc
passport.use(new LocalStrategy(User.authenticate()));     //p.9

//seeding database .(data ko ek na ek baar toh chalenge hi)
// seedDB()  //run only 1 time then comment it..because it will create copy of database again n again




//middleware to use krna 
app.use(express.urlencoded({extended:true})); 
//urlencoded means jo bhi data form se ayega usko url m encode krke bhejega
//extended:true means complex data bhi bhej skte like arrays n objects
//jo bhi data form se ayega usko req.body m milega

//session ko use krna.session middleware
let configsession={
    secret:"keyboard cat",  //secret is used to sign the session ID cookie, can be any string
    resave:false,           //resave:false means session will not be saved back to the session store if it was never modified during the request
    saveUninitialized:true,  //saveUninitialized:true means a session that is new but not modified will still be saved to the store
    cookie: { 
        httpOnly:true,
        expires: Date.now()+24*7*60*60*1000,
        maxAge:24*7*60*60*1000
    }
}


app.use(session(configsession)); //to use session

app.use(flash()); //to use/run flash


//to use passport ki cheeze
app.use(passport.initialize()); //passport ki cheezo ko use kr sko   //p.5
app.use(passport.session()); //session taki hum isko locally store kr paye /taki vo apke session k andr yaad rkh paye  //p.6
                             
// use static serialize and deserialize of model for passport session support     //copy from doc 
passport.serializeUser(User.serializeUser());                                     //copy from doc //p.7
passport.deserializeUser(User.deserializeUser());                                 //copy from doc //p.8


//creating middleware for locals
app.use((req,res,next)=>{
    //khi se bhi req.user ko access krne k liye locals m store kra rhe h middleware m daal kr
    res.locals.currentUser=req.user; //ab currentUser ki mdd se khi se bhi check kr skte h
    //there will be 2 types of flash messages-success n error
    res.locals.success=req.flash('success'); //res.locals is used to make the variable available in all templates.stored in locals object
    res.locals.error=req.flash('error');//stored in locals object
    next(); 
});

//using middle 
//so that hr ek incoming request k liye path check kiya jaye
app.use(productRoutes); //to use product routes

//using middleware
//so that hr ek incoming request k liye path check kiya jaye
app.use(reviewRoutes); //to use review routes

//using middleware for authroute
app.use(authRoutes);//so that hr ek incoming request k liye path check kiya jaye //p.4


//using cartRoute
app.use(cartRoutes); //so that hr ek incoming request k liye path check kiya jaye //p.4





app.listen(8080,()=>{      //!
    console.log(`Sever connected at port 8080`)
})




















