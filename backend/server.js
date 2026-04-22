const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");

const User = require("./models/User");
const Item = require("./models/Item");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// ✅ FIXED MongoDB Connection
mongoose.connect("mongodb://localhost:27017/lostfound")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// ✅ FIXED multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage: storage });


// ---------------- REGISTER ----------------
app.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.json({ message: "Please enter email & password" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      email,
      password: hashedPassword,
    });

    await newUser.save();
    res.json({ message: "Registered successfully" });

  } catch (err) {
    res.json({ message: "Error in registration" });
  }
});


// ---------------- LOGIN ----------------
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.json({ message: "Enter email & password" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.json({ message: "Wrong password" });
    }

    const token = jwt.sign({ id: user._id }, "secretkey");

    res.json({ message: "Login successful", token });

  } catch (err) {
    res.json({ message: "Error in login" });
  }
});


// ---------------- ADD ITEM ----------------
app.post("/add-item", upload.single("image"), async (req, res) => {
  try {
    const { name, description, location, type } = req.body;

    if (!name || !description || !location) {
      return res.json({ message: "Fill all fields" });
    }

    const newItem = new Item({
      name,
      description,
      location,
      type,
      image: req.file ? req.file.filename : "",
    });

    await newItem.save();
    res.json({ message: "Item added successfully" });

  } catch (err) {
    res.json({ message: "Error adding item" });
  }
});


// ---------------- GET ITEMS ----------------
app.get("/items", async (req, res) => {
  const items = await Item.find();
  res.json(items);
});


// ---------------- SEARCH ----------------
app.get("/search/:query", async (req, res) => {
  const query = req.params.query;

  const items = await Item.find({
    name: { $regex: query, $options: "i" },
  });

  res.json(items);
});


app.listen(5000, () => console.log("Server running on port 5000"));