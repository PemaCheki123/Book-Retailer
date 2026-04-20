const express = require('express');
let books = require("../books.js");
const public_users = express.Router();

let { users, isValid } = require("./regd_users.js");

public_users.post('/register', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
    }

    if (isValid(username)) {
        return res.status(409).json({ message: "User already exists" });
    }

    users.push({ username, password });

    return res.status(200).json({ message: "User successfully registered" });
});

module.exports.general = public_users;