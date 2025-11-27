const mongoose = require('mongoose');
mongoose.connect("mongodb://127.0.0.1:27017/shoes");

const userSchema = mongoose.Schema({
    fullname: String,
    username: String,
    email:String,
    password:String
});

const user = mongoose.models.user || mongoose.model('user', userSchema);

module.exports = user;