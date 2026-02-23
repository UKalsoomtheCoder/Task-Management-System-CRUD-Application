const express = require('express');
const app = express();
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const userModel = require('./models/user');
const taskModel = require('./models/task');
const cors = require('cors');
const dbConnection = require('./config/db');
const bcrypt = require('bcrypt');

dotenv.config();
dbConnection();

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// User signup
app.post('/create', async (req, res) => {
  const { username, email, password } = req.body;
  bcrypt.genSalt(10, (err, salt) => {
    bcrypt.hash(password, salt, async (err, hash) => {
      const newuser = await userModel.create({ username, email, password: hash });
      res.send(newuser);
    });
  });
});

// Login
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await userModel.findOne({ email });
  if (!user) return res.send("something went wrong");

  bcrypt.compare(password, user.password, (err, result) => {
    if (result) {
      const token = jwt.sign({ email: user.email }, "secret");
      res.cookie("token", token, {
        httpOnly: false,
        secure: false,
        sameSite: "lax",
        path: "/"
      });
      res.send("you are logged in.");
    } else {
      res.send("something went wrong");
    }
  });
});

// Tasks
app.get("/tasks", async (req, res) => {
  const tasks = await taskModel.find();
  res.send(tasks);
});

app.get("/tasks/:id", async (req, res) => {
  try {
    const task = await taskModel.findById(req.params.id);
    res.send(task);
  } catch {
    res.send({ error: "Task not found" });
  }
});

app.post("/task", async (req, res) => {
  const task = await taskModel.create(req.body);
  res.send(task);
});

app.put("/update/:id", async (req, res) => {
  const task = await taskModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.send(task);
});

app.delete("/delete/:id", async (req, res) => {
  await taskModel.findByIdAndDelete(req.params.id);
  res.send("Deleted");
});


app.listen(3000, () => console.log("Server running on port 3000"));
