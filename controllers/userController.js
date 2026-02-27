const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { MongoClient } = require("mongodb");
const dotenv = require("dotenv");
var ObjectId = require("mongodb").ObjectId;

dotenv.config();
const uri = process.env.MONGODB_URI;

let client;

async function connectClient() {
  if (!client) {
    client = new MongoClient(uri);
    await client.connect();
    console.log("MongoDB connected!");
  }
}

async function signUp(req, res) {
  const { username, password, email } = req.body;

  try {
    await connectClient();
    const db = client.db("versioncontrol");
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({ username });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      username,
      password: hashedPassword,
      email,
      repositories: [],
      followUsers: [],
      starRepos: [],
    };

    const result = await usersCollection.insertOne(newUser);

    const token = jwt.sign(
      { id: result.insertId },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.json({ message: "User registered successfully", token, userId:result.insertId });
  } catch (error) {
    console.error("Error during sign up:", error.message);
    res.status(500).send("Server Error");
  }
}

async function login(req, res) {
  const { email, password } = req.body;

  try {
    await connectClient();
    const db = client.db("versioncontrol");
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials!" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials!" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY, {
      expiresIn: "1h",
    });
    res.json({ token, userId: user._id });
  } catch (error) {
    console.error("Error during login:", error.message);
    res.status(500).send("Server Error");
  }
}

async function getAllUsers(req, res) {
  try {
    await connectClient();
    const db = client.db("versioncontrol");
    const usersCollection = db.collection("users");

    const users = await usersCollection.find({}).toArray();
    res.json(users);
  } catch (error) {
    console.error("Error during fetching:", error.message);
    res.status(500).send("Server Error");
  }
}

async function getUserProfile(req, res) {
  const currentID = req.params.id;

  try {
    await connectClient();
    const db = client.db("versioncontrol");
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({
      _id: new ObjectId(currentID),
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.send(user);
  } catch (error) {
    console.error("Error during fetching:", error.message);
    res.status(500).send("Server Error");
  }
}

async function updateUserProfile(req, res) {
  const currentID = req.params.id;
  const { email, password } = req.body;

  try {
    await connectClient();
    const db = client.db("versioncontrol");
    const usersCollection = db.collection("users");

    const updateFields = {};

    // update email only if provided
    if (email && email.trim() !== "") {
      updateFields.email = email.trim();
    }

    // update password only if provided
    if (password) {
      updateFields.password = await bcrypt.hash(password, 10);
    }

    // if nothing to update
    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    const result = await usersCollection.findOneAndUpdate(
      { _id: new ObjectId(currentID) },
      { $set: updateFields },
      { returnDocument: "after" }
    );

    if (!result.value) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: "Profile updated successfully",
      user: result.value,
    });
  } catch (error) {
    console.error("Error during updating:", error.message);
    res.status(500).send("Server Error");
  }
}

async function deleteUserProfile(req, res) {
  const currentID = req.params.id;
  try {
    await connectClient();
    const db = client.db("versioncontrol");
    const usersCollection = db.collection("users");

    const result = await usersCollection.deleteOne({
      _id: new ObjectId(currentID),
    });

    if (result.deletedCount == 0) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ message: "User Profile deleted" });
  } catch (error) {
    console.error("Error during fetching:", error.message);
    res.status(500).send("Server Error");
  }
}

module.exports = {
  getAllUsers,
  signUp,
  login,
  getUserProfile,
  updateUserProfile,
  deleteUserProfile,
};
