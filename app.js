const express = require('express');

const usermodel = require('./models/usermodel');

const app = express();
const bcrypt = require('bcrypt');
const path = require('path');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));



app.use(cookieParser());




// app.use((req, res, next) => {
//     console.log("middleware");
//     next();
// });



app.post("/create",async(req,res)=>{
    let {name,email,password} = req.body;
    bcrypt.genSalt(10, function(err, salt) {
    bcrypt.hash(password, salt, async function(err, hash) {
        let user = await usermodel.create({
            name: name,
            email: email,
            password: hash
        });
        let tokenFuck = jwt.sign({email},"secret");
        res.cookie("tokenFuck",tokenFuck);
        return res.status(200).json({
            message: "User created successfully",
            user: user
        });
    });
    
});
});

app.post("/logout", (req, res) => {
    res.clearCookie("tokenFuck");
    return res.status(200).json({
        message: "User logged out successfully"
    });
});

app.post('/login',async (req, res) => {
    let { email, password } = req.body;
    let user = await usermodel.findOne({ email });
    if (!user) {
        return res.status(400).json({
            message: "User not found"
        });
    }
    
     bcrypt.compare(password, user.password, function(err, result) {
     if(err){
        return res.status(400).json({
            message: "Invalid password"
        });
     }
     if(result){
        let tokenFuck = jwt.sign({email},"secret");
        res.cookie("tokenFuck",tokenFuck);
        return res.status(200).json({
            message: "User logged in successfully",
            user: user
        });
        }
}); 
});




app.listen(3000);

