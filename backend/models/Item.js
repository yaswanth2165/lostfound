const mongoose = require("mongoose");

const ItemSchema = new mongoose.Schema({
  name: String,
  description: String,
  location: String,
  type: String, // lost or found
  image: String,
});

module.exports = mongoose.model("Item", ItemSchema);