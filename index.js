const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const adminUserRoutes = require('./routes/adminUserRoutes');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use('/api/admin/users', adminUserRoutes);

mongoose.connect(process.env.MONGODB_STRING || "mongodb://localhost:27017/kpopcebu");
mongoose.connection.once("open", () => console.log("Connected to MongoDB"));

// Routes Middleware
app.use("/auth", authRoutes);
app.use("/users", userRoutes);

if (require.main === module) {
    app.listen(process.env.PORT || 4000, () => {
        console.log(`API is now online on port ${process.env.PORT || 4000}`);
    });
}

module.exports = { app, mongoose };