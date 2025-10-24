const mongoose = require("mongoose");

const info = mongoose.Schema({

},{Timestamps:true});

const infoModel = mongoose.model("infoModel",info);

module.exports = infoModel;