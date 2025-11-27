const express = require("express");
const app = express();
const port = 3000;
const path = require('path');
const bodyParser = require('body-parser');
const userModel = require('./models/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
app.use(express.static('public'));



app.set("view engine", "ejs");
app.set('views', path.join(__dirname, 'views'));
app.use(express.json());
app.use(express.urlencoded({extends: true}));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.get('/', (req,res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});




app.get('/profile', isLoggedIn, async (req,res) => {
  let user = await userModel.findOne({email: req.user.email});
  res.render('profile', {user});
});

app.get('/register', (req,res) => {
  res.sendFile(path.join(__dirname, 'views', 'register.html'));
})

app.post('/register', async (req,res) => {
  let {fullname,username,email,password} = req.body;

  let user = await userModel.findOne({email});
  if(user) return res.status(500).send("You Have Already register With this email");

  bcrypt.genSalt(10, (err,salt) => {
    bcrypt.hash(password, salt, async (err, hash) => {
      let user = await userModel.create({
        fullname,
        username,
        email,
        password:hash
      });

      let token = jwt.sign({email: email, userid:user._id}, "shhhh");
      res.cookie("token", token);
      res.sendFile(path.join(__dirname, 'views', 'index.html'));
    });
  });
});


app.post('/login', async (req,res) => {
  let {email, password} = req.body;

  let user = await userModel.findOne({email});
  if(!user) return res.status(500).send("Something went wrong");

  bcrypt.compare(password,user.password, function (err,result) {
    if(result){
      let token = jwt.sign({email: email, userid:user._id}, "shhhh");
      res.cookie("token", token);
      res.status(200)
      res.render("profile");
    }
    else res.sendFile(path.join(__dirname, 'views', 'index.html'));
  })
});

function isLoggedIn(req,res,next) {
  if(!req.cookies || req.cookies.token || req.cookies.token===""){
    return res.sendFile(path.join(__dirname, 'views', 'index.html'));
  } else {
    try {
      let data = jwt.verify(req.cookies.token, "shhhh");
      req.user = data; // Set the user data in the request object
    } catch (error) {
      return res.send("enter correct data");
    }
  }
  next();
}



app.listen(port,() => {
    console.log(`server running at http://localhost:${port}`);
});
