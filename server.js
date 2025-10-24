const express = require("express");
const app = express();
const cors = require("cors");
const mongoose = require("mongoose");
const ejs = require("ejs");
const expressEjs = require("express-ejs-layouts");
const mysql = require('mysql2/promise');
const session = require("express-session");

// For Mongoose schema and model insertion
const infoModel = require("./schema/scheModal.js");
const { timedEventsToMeasurements, lastEventId, createAttachmentEnvelopeItem } = require("@sentry/core");


//Mysql databse connection part 
const mysqldb = mysql.createPool({
    host : "localhost",
    user : "root",
    password : "@Shoon2006" ,
    database : "trip_project",
    connectionLimit : 20,
    queueLimit : 0 ,
    waitForConnections : true
})

let PORT = 4000;
// insert cors and default css, js,image using ejs layout
app.use(cors());
app.set("views", "./view");
app.set("view engine" , "ejs");
app.set("layout","./default/index.ejs");
app.use(express.static("./public"));
app.use(expressEjs);


let url = "mongodb+srv://pyaekhant:pyaekhant@cluster0.daf0ypo.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

//Mongodb database connecting and express server running 

mongoose.connect(url)
.then(()=>{
    console.log("Database connection is successfully connected.");
    app.listen(PORT,() => {
        console.log("Server is running on PORT" , PORT)
    })
});

//middleware part 

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
    secret : "bbpSecret",
    resave : false,
    saveUninitialized : false
}))

app.use(async(req,res,next)=>{
    res.locals.user = req.session.user;
    next();
})
// ==== is check login function
const isloggedIn = async(req,res,next) => {
    if(!req.session.user){
        return res.redirect("/signin");
    }
    next();
}
// ======= Route =======
app.get("/" ,isloggedIn, async(req,res) => {
    res.render("home",{title: "Home Page" , cssFile : "home.css" , button :true});
});
app.get("/home" , async(req,res) => {
    res.redirect("/");
});

app.get("/signin",async(req,res) => {
    res.render("signin" , {
        title : "Sign In Page" ,
        cssFile :"signin.css",
        error:null,
        button : true
    })
});
//profile route 
app.get("/profile" , async(req,res)=>{
  try{
        const fname = req.session.user.firstName;
        const lastName = req.session.user.lastName;
        const email = req.session.user.email;
        console.log(fname,lastName,email);
        const [rows] = await mysqldb.query("select * from userInfo where FirstName=? and LastName=? and Email=?",[fname,lastName,email]);
        console.log(rows)
        res.render("profile",{
            title : "Profile",
            cssFile : "profile.css",
            info : rows
        })

  }catch(error){
    console.log("Server Error!",error)
  }
});

app.get("/profile/back" ,async(req,res) => {
    res.status(301);
    res.redirect("/home")
})

app.get("/destinatiions/back",async(req,res)=>{
    res.status(301);
    res.redirect("/home")
})
app.get("/signup" ,async(req,res) => {
    res.render("signup" ,{title:"Sign Up Page" , cssFile:"signup.css"})
});

//===== delete ====
app.get("/delete/:id" ,async(req,res) => {
    const id = req.params.id;
    try{
        const [rows] = await mysqldb.query("delete from dashboard where id=?" , [id]);
        res.redirect("/destinations");

    }catch(error){
        console.log("Server error!" , error)
    }
});

// app.get("/update/:id" , async(req,res)=>{
//     const id = req.params.id;
//     try{
//         const [rows] = await mysqldb.query("select * from dashboard where id=?" , [id]);
//         if(rows[0].Trip == "From Yangon to Mandalay"){
//             res.render("update")
//         }

//     }catch(error){
//         console.log("Server Error",error)
//     }
// });

//formiddle ware


const middleware = async(req,res,next) =>{
   
    const email = req.session.user.email;
    const password = req.session.user.password;

    try{
        const [rows] = await mysqldb.query("select * from admin where Email=? and Password=?",[email,password]);
        if(rows.length == 0 ){
            next();
        }
        else{
          
            if(req.url == "/destinations/dashboard"){
                res.redirect("/admin/destinations")
                
            }
            else if(req.url == "/destinations/yangongate"){
                res.redirect("/admin/destinations/yangongate");
            }
            else if(req.url == "/destinations/mandalaygate"){
                res.redirect("/admin/destinations/mandalaygate");

            }
            else if(req.url == "/destinations/pyaygate"){
                res.redirect("/admin/destinations/pyaygate");

            }
            else if(req.url == "/destinations/bagogate"){
                res.redirect("/admin/destinations/bagogate");

            }
            else if(req.url == "/destinations/taunggyigate"){
                res.redirect("/admin/destinations/taunggyigate");
  
            }
            else if(req.url == "/destinations/naypyithawgate"){
                res.redirect("/admin/destinations/naypyithawgate");

            }
            else if(req.url == "/services"){
                res.redirect("/admin/services");

            }
            else{
                res.redirect("/admin/destinations");
            }
        }

    }catch(error){
        console.log("Server Error on admin" , error)
    }
 }



app.get("/destinations" ,middleware,async(req,res) => {
   try{
       const fname = req.session.user.firstName;
       const lname = req.session.user.lastName;
       const [rows] = await mysqldb.query("select * from dashboard where firstName=? and lastName=?",[fname,lname]);
       res.render("fortripmap" , 
        {
            title : "Destination Page" ,
            cssFile: "fortripmap.css",
            info : rows

        });
   }catch(error){
    console.log("Server Error!" , error)
   }
});

app.get("/destinations/dashboard" ,middleware, async(req,res) => {
    res.redirect("/destinations");
});


//log out function 
app.get("/profiles/logout",async(req,res)=>{
    req.session.destroy((err)=>{
        if(err){
            console.log("log out error", err);
            return res.redirect("/profile")
        }
        res.clearCookie("connect.sid");
        res.redirect('/signin');
    })
})


// ===== sign Up post route ====
app.post("/signup",async(req,res) => {
  
        try{
            let {firstName,lastName,email,password,phone,address} = req.body;
            const [rows] = await mysqldb.query("insert into userInfo(FirstName,LastName,Email,Passward,Phone,address) values (?,?,?,?,?,?)",[firstName,lastName,email,password,phone,address]);
             req.session.user = {firstName,lastName ,email,password};
             res.status(200);
             res.setHeader("Content-type","application/json");
             res.json("You are successfully login.");
             
        }catch(error){
            res.status(500);
            console.log("error between req.end and database" , error)
        }
 })

app.post("/signin" ,async(req,res) => {
    const {email, password} = req.body;
     try{

        let [rows] = await mysqldb.query("select * from userInfo where Email=? and Passward=?;" ,[email,password]);
        if(rows.length === 0){
            return res.render("signin",{title : "Sign In Page" ,cssFile :"signin.css", button : `<button type="button" ><a href="/signUp">Sign Up</a></button>`,error:"Email or Password is incorrect!"})
        }else{
            // console.log(rows[0].FirstName);
            req.session.user = {firstName:rows[0].FirstName,lastName : rows[0].LastName,email:rows[0].Email,password:rows[0].Passward};
            res.redirect("/home");
        }

    }catch(error){
        res.status(500);
        console.log("Server error ", error)
    }
});
app.get("/destinations/:gate",middleware,async(req,res)=> {

    try{
        const  gate = req.params.gate;
        const [rows] = await mysqldb.query(`select * from ${gate}`);
        console.log(rows);
        res.render("fortripmap",{
            title: `${gate}` , 
            route : "./partials/gates.ejs",
            cssFile:"fortripmap.css",
            newcss : "gates.css",
            info : rows,
            gate,
        }
        )

    }catch(error){
        res.status(500);
        res.send("server error!")
        
    }
    
});

app.get("/destinations/:gate/buying/seats/:id",async(req,res)=>{
  try{
     const gate = req.params.gate;
     const id = req.params.id;
     console.log(id);
     const fname = req.session.user.firstName;
     const lname = req.session.user.lastName;
     console.log(fname,lname);
     const [rows] = await mysqldb.query(`select *  from  ${gate} where id=?` , [id]);
     console.log(rows);
     res.render("fortripmap",{
        title : "Buying Ticket",
        route:"./partials/seeds/seats.ejs",
        cssFile:"fortripmap.css",
        newcss:"seats.css",
        info : rows,
        fname,
        lname,
        gate
     })

   }catch(error) {
    console.log("Server Error!",error)
   }
})


app.post("/destinations/:gate/buying/seeds",async(req,res)=> {

    try{

        const gate = req.params.gate;
        const {fname,lname,time,date,selectedSeats,price,trip} = req.body;
        const dateObj = new Date(date);
        const localdate = dateObj.toISOString().split('T')[0]; 
        console.log(localdate)
        const [rows] = await mysqldb.query("insert into dashboard(firstName,lastName,Seed,Date,Time,Price,Trip) values(?,?,?,?,?,?,?)",[fname,lname,selectedSeats,localdate,time,price,trip]);
        res.status(200);
        res.setHeader("Content-type","application/json");
        res.json("Chit Tal");

    }catch(error){
        console.log("Server Error!",error);
    }
    
});


//Mandalaygate

// app.get("/destinations/mandalaygate",middleware,async(req,res)=>{
//     try{
//         const [rows] = await mysqldb.query("select * from mandalaygate");
//         res.render("fortripmap",{
//             title : "Mandalay Gate",
//             cssFile : "fortripmap.css",
//             newcss : "yangonGate.css",
//             route : "./partials/mandalaygate.ejs",
//             info : rows
//         })

//     }catch(error){
//         console.log("Server Error!",error);
//     }
// });

// app.get("/destinations/mandalaygate/buying/seeds/:id",async(req,res)=>{
//     const id = req.params.id;
//     try{
//         middleware2(req,res);
//         const [rows] = await mysqldb.query("select * from mandalaygate where id=?" , [id]);
//         const fname = req.session.user.firstName;
//         const lname = req.session.user.lastName;
//         console.log(fname,lname);
//         res.render("fortripmap",{
//             title : "MandalySeeds",
//             route : "partials/seeds/yangoseed.ejs",
//             cssFile : "fortripmap.css",
//             newcss : "yangonseed.css",
//             info : rows,
//             fname,
//             lname

//         })

//     }catch(error){
//         console.log("Server Error!",error);

//     }
// });

// app.get("/destinations/yangongate/buying/seeds",async(req,res)=>{
//     try{
//         const {fname,lname,date,time,selectedSeats,trip,price } = req.body;
//         const dateObj = new Date(date);
//         const localdate = dateObj.toISOString().split('T')[0]; 
//         const [rows] = await mysqldb.query("insert into dashboard(firstName,lastName,Seed,Date,Time,Price,Trip) values(?,?,?,?,?,?,?)",[fname,lname,selectedSeats,localdate,date,time,price,trip]);
//         res.status(200);
//     }catch(error){
//         console.log("Server Error" , error)
//     }
// });

// //Bago Gate server 

// app.get("/destinations/bagogate",middleware,async(req,res) => {
//     try{

//         const [rows] = await mysqldb.query("select * from bagogate");
//         res.render("fortripmap" , {
//             title : "Bago Gate",
//             cssFile : "fortripmap.css",
//             newcss : "yangonGate.css" , 
//             route  : "./partials/bagoGate.ejs",
//             info : rows 
//         })

//     }catch(error){
//         console.log("Server Error!" , error);
//     }
// });

// app.get("/destinations/bagogate/buying/seeds/:id" ,async(req,res)=>{
//     const id = req.params.id;
//     try{
//          const fname = req.session.user.firstName;
//          const lname = req.session.user.lastName;
//         const [rows] = await mysqldb.query("select * from bagogate where id=?" , [id]);
//         res.render("fortripmap", {
//             title : "Bago Seeds",
//             cssFile : "fortripmap.css",
//             newcss : "yangonseed.css" , 
//             route : "partials/seeds/yangoseed.ejs",
//             info : rows,
//             fname,
//             lname,
//         });

//     }catch(error){
//         console.log("Server Error!" , error)
//     }
// });

// app.get("/destinations/bagogate/buying/seeds" , async(req,res) =>{
    
//     try{
//         const {fname,lname,selectedSeats,date,time,price,trip} = req.body;
//         const datObj = new Date(date);
//         const localdate = datObj.toISOString.split("T")[0];
//         const [rows ] = await mysqldb.query("insert into dashboard(firstName,lastName,Seed,Date,Time,Price,Trip) values(?,?,?,?,?,?,?)",[fname,lname,selectedSeats,localdate,date,time,price,trip]);
//         res.status(200);
//     }catch(error){
//         console.log("Server Error!" ,error)
//     }
// });

// //=== Pyay Gate ====

// app.get("/destinations/pyaygate" , middleware,async(req,res) => {
//     try{

//         const [rows] = await mysqldb.query("select * from pyaygate");
//         res.render("fortripmap",{
//             title : "Pyay Gate",
//             cssFile : "fortripmap.css" ,
//             newcss : "yangonGate.css",
//             route : "./partials/pyayGate.ejs",
//             info : rows,
//         })

//     }catch(error){
//         console.log("Server Error!" , error);
//     }
// });

// app.get("/destinations/pyaygate/buying/seeds/:id" , async(req,res) => {
//     const id = req.params.id;
//     try{
//        const fname = req.session.user.firstName;
//        const lname = req.session.user.lastName;
//        const [rows] = await mysqldb.query("select * from pyaygate where id=?" , [id]);
//        res.render("fortripmap",{
//         title : "Pyay Seed ",
//         cssFile : "fortripmap.css",
//         newcss : "yangonseed.css",
//         route : "partials/seeds/yangoseed.ejs",
//         info  : rows,
//         fname,
//         lname
//        })
//     }catch(error){
//         console.log("Server Error!", error);
//     }
// });

// app.get("/destinations/pyaygate/buying/seeds" , async(req,res) =>{
    
//     try{
//         const {fname,lname,selectedSeats,date,time,price,trip} = req.body;
//         const datObj = new Date(date);
//         const localdate = datObj.toISOString.split("T")[0];
//         const [rows ] = await mysqldb.query("insert into dashboard(firstName,lastName,Seed,Date,Time,Price,Trip) values(?,?,?,?,?,?,?)",[fname,lname,selectedSeats,localdate,date,time,price,trip]);
//         res.status(200);
//     }catch(error){
//         console.log("Server Error!" ,error)
//     }
// });

// //=== Nay Pyi Thaw ====

// app.get("/destinations/naypyithawgate" ,middleware, async(req,res) => {
//     try{

//         const [rows] = await mysqldb.query("select * from naypyithawgate");
//         res.render("fortripmap",{
//             title : "Pyay Gate",
//             cssFile : "fortripmap.css" ,
//             newcss : "yangonGate.css",
//             route : "./partials/nyipyithawGate.ejs",
//             info : rows,
//         })

//     }catch(error){
//         console.log("Server Error!" , error);
//     }
// });

// app.get("/destinations/naypyithawgate/buying/seeds/:id" , async(req,res) => {
//     const id = req.params.id;
//     try{
//        const fname = req.session.user.firstName;
//        const lname = req.session.user.lastName;
//        const [rows] = await mysqldb.query("select * from naypyithawgate where id=?" , [id]);
//        res.render("fortripmap",{
//         title : "Pyay Seed ",
//         cssFile : "fortripmap.css",
//         newcss : "yangonseed.css",
//         route : "partials/seeds/yangoseed.ejs",
//         info  : rows,
//         fname,
//         lname
//        })
//     }catch(error){
//         console.log("Server Error!", error);
//     }
// });

// app.get("/destinations/naypyithawgate/buying/seeds" , async(req,res) =>{
    
//     try{
//         const {fname,lname,selectedSeats,date,time,price,trip} = req.body;
//         const datObj = new Date(date);
//         const localdate = datObj.toISOString.split("T")[0];
//         const [rows ] = await mysqldb.query("insert into dashboard(firstName,lastName,Seed,Date,Time,Price,Trip) values(?,?,?,?,?,?,?)",[fname,lname,selectedSeats,localdate,date,time,price,trip]);
//         res.status(200);
//     }catch(error){
//         console.log("Server Error!" ,error)
//     }
// });

// //Taunggyi gate ====
// app.get("/destinations/taunggyigate" , middleware,async(req,res) => {
//     try{

//         const [rows] = await mysqldb.query("select * from taunggyigate");
//         res.render("fortripmap",{
//             title : "Pyay Gate",
//             cssFile : "fortripmap.css" ,
//             newcss : "yangonGate.css",
//             route : "./partials/taunggyiGate.ejs",
//             info : rows,
//         })

//     }catch(error){
//         console.log("Server Error!" , error);
//     }
// });

// app.get("/destinations/taunggyigate/buying/seeds/:id" , async(req,res) => {
//     const id = req.params.id;
//     try{
//        const fname = req.session.user.firstName;
//        const lname = req.session.user.lastName;
//        const [rows] = await mysqldb.query("select * from taunggyigate where id=?" , [id]);
//        res.render("fortripmap",{
//         title : "Pyay Seed ",
//         cssFile : "fortripmap.css",
//         newcss : "yangonseed.css",
//         route : "partials/seeds/yangoseed.ejs",
//         info  : rows,
//         fname,
//         lname
//        })
//     }catch(error){
//         console.log("Server Error!", error);
//     }
// });

// app.get("/destinations/taunggyigate/buying/seeds" , async(req,res) =>{
    
//     try{
//         const {fname,lname,selectedSeats,date,time,price,trip} = req.body;
//         const datObj = new Date(date);
//         const localdate = datObj.toISOString.split("T")[0];
//         const [rows ] = await mysqldb.query("insert into dashboard(firstName,lastName,Seed,Date,Time,Price,Trip) values(?,?,?,?,?,?,?)",[fname,lname,selectedSeats,localdate,date,time,price,trip]);
//         res.status(200);
//     }catch(error){
//         console.log("Server Error!" ,error)
//     }
// });

///services

app.get("/services" ,middleware, async(req,res)=>{
     try{
        const [rows]= await mysqldb.query("select * from services");
  
        res.render("service",{
            title : "Service Page",
            cssFile: "service.css",
            info : rows
        })
        
     }catch(error){
        console.log("Server Error on service" , error)
     }
});

app.get("/services/back", async(req,res)=>{
    res.redirect("/home")
})


//For Admin 
app.get("/admin/destinations" ,async(req,res) => {
    try{
        const [rows] = await mysqldb.query("select * from dashboard");
        res.render("admin/tripmap" , 
         {
             title : "Admin Destination Page" ,
             cssFile: "fortripmap.css",
             info : rows
 
         });
    }catch(error){
     console.log("Server Error From Admin!" , error)
    }
 });

 app.get("/admin/services",async(req,res)=>{
    try{
        const [rows] = await mysqldb.query("select * from services");
        res.render("admin/adminservice",{
            title :"Admin Service",
            cssFile : "service.css",
             info : rows,
        })

    }catch(error){
        console.log("Server Error on admin service", error)
    }
 })

 app.get("/admin/destinations/:gate" , async(req,res) => {
    try{
        const gate = req.params.gate;
        const [rows] = await mysqldb.query(`select * from ${gate}`);
        res.render("admin/tripmap",{
            title : `${gate}`,
            cssFile : "fortripmap.css" ,
            newcss : "yangonGate.css",
            route : "./roll/adminGate.ejs",
            info : rows,
            gate
        })

    }catch(error){
        console.log("Server Error!" , error);
    }
});




app.get("/admin/destinations/:gate/create" , async(req,res) =>{
    
    try{
        const gate = req.params.gate;
        const id = req.params.id;
        const [rows] = await mysqldb.query(`select * from ${gate}`,[gate]);
        res.render("admin/plan/create.ejs",{
            title :"Admin Creation",
            cssFile:"admins/plancreate.css",
            info : rows,
            gate
        })
    }catch(error){
    }
});

app.post("/admin/destinatiions/:gate/create/:id",async(req,res)=>{
    const id = req.params.id;
    const gate  = req.params.gate;
    try{
        const {trip,date,time,price} =req.body;
        console.log(trip,time,date,price);
        
        const [rows] = await mysqldb.query(`insert into ${gate}(Trip,DepartureDate,DepartureTime,Price) values(?,?,?,?)`,[trip,date,time,price]);
        res.status(200);
        res.redirect(`/admin/destinations/${gate}`);
    }catch(error){
        console.log("Server Error on admin create trip ", error)
    }
});

app.get("/admin/destinations/:gate/delete/:id",async(req,res)=>{
    const id = req.params.id;
    const gate = req.params.gate;
    try{
        const [rows] = await mysqldb.query(`delete from ${gate} where id=?`,[id]);
        res.status(200);
        res.redirect(`/admin/destinations/${gate}`);

    }catch(error){
        console.log("Server Error on admin deleting trip",error)
    }
});
app.get("/admin/destinations/:gate/update/:id" , async(req,res) =>{
    const gate = req.params.gate;
    const id = req.params.id;
    try{
        const [rows] = await mysqldb.query(`select * from ${gate} where id=?`,[id]);
        res.render("admin/plan/update.ejs",{
            title : "Admin  Update Page",
            cssFile :"admins/plancreate.css",
            info : rows,
            gate,
        });

    }catch(error){
        console.log("ServerError on update page on admin ", error)
    }
})
app.post("/admin/destinations/:gate/update/:id",async(req,res)=>{
    const id = req.params.id;
    const gate = req.params.gate;
    try{
         const {trip,date,time,price} = req.body;
         const [rows] = await mysqldb.query(`update ${gate} set Trip=? ,DepartureDate=?,DepartureTime=?,Price=? where id=?`,[trip,date,time,price,id]);
         res.redirect(`/admin/destinations/${gate}`);
        }catch(error){
        console.log("Server Error on admin update trip",error)
    }
})

app.get("/admin/services/create",async(req,res)=>{
    res.render("admin/service/create.ejs",{
        title : "Service Create page",
        cssFile : "admins/sercreate.css"
    })
})

app.post("/admin/services/create" , async(req,res)=>{
    try{
        const {serviceName,servicePage,imagePath} = req.body;
        const [rows] = await mysqldb.query("insert into services(serviceName,servicePage,image_path) values(?,?,?)" , [serviceName,servicePage,imagePath]);
        res.status(200);
        res.redirect("/admin/services")
    }catch(error){
        console.log("Server Error on Admin service create",error)
    }
});

app.get("/admin/services/update/:id" ,async(req,res)=>{
    const id = req.params.id;
    try{
       const [rows] = await mysqldb.query("select * from services where id=?",[id]);
       res.render("admin/service/update" , {
        title : "Admin Update Part" ,
        cssFile : "admins/sercreate.css",
        info : rows,
       })
    }catch(error){
        console.log("Server Error on admin service update");
    }
});

app.get("/admin/services/delete/:id",async(req,res)=>{
    try{
        const id = req.params.id;
        const [rows] = await mysqldb.query("delete from services where id=?",[id]);
        res.status(200);
        res.redirect("/admin/services")
    }catch(error){
        console.log("Server Error on admin delete", error);
    }
})

app.post("/admin/services/update/:id",async(req,res) =>{
    const id =req.params.id;
    try{
        const {serviceName,servicePage,imagePath} = req.body;
        const [rows] = await mysqldb.query("update services set ServiceName=?,ServicePage=?,image_path=? where id=?",[serviceName,servicePage,imagePath,id]);
        res.status(200);
        res.redirect("/admin/services")
    }catch(error){
        console.log("Server Error on admin update",error);
    }
});








