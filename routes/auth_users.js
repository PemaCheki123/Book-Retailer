const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("../books.js");
const regd_users = express.Router();

let users = [];
// Helper function to check if username exists
const isValid = (username) => {
    let userswithsamename = users.filter((user) => {
        return user.username === username;
    });
    return userswithsamename.length > 0;
}

// Helper function to check if username and password match
const authenticatedUser = (username, password) => {
    let validusers = users.filter((user) => {
        return (user.username === username && user.password === password);
    });
    return validusers.length > 0;
}

// Only registered users can login
regd_users.post("/login", (req, res) => {
  const { username, password } = req.body;

  // check input
  if (!username || !password) {
      return res.status(400).json({ message: "Username and password required" });
  }

  // validate user
  if (authenticatedUser(username, password)) {

    // generate JWT token (use username, NOT password)
    let accessToken = jwt.sign(
      { username: username },
      "access",
      { expiresIn: 60 * 60 }
    );

    // store session
    req.session.authorization = {
      accessToken,
      username
    };

    return res.status(200).json({
      message: "Login successful",
      token: accessToken
    });

  } else {
    return res.status(401).json({
      message: "Invalid Login credentials"
    });
  }
});


// Add or modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  let filtered_book = books[isbn];
  if (filtered_book) {
      let review = req.query.review;
      let reviewer = req.session.authorization['username'];
      if (review) {
          filtered_book['reviews'][reviewer] = review;
          books[isbn] = filtered_book;
          return res.status(200).send(`The review for the book with ISBN  ${isbn} has been added/updated.`);
      }
      return res.status(404).json({message: "Empty review provided"});
  } else {
      res.status(404).json({message: `Book with the ISBN  ${isbn} not found.`});
  }
});

regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const reviewer = req.session.authorization?.username;

    let book = books[isbn];

    if (!book) {
        return res.status(404).json({
            message: `Book with ISBN ${isbn} not found.`
        });
    }

    if (book.reviews[reviewer]) {
        delete book.reviews[reviewer];

        return res.status(200).json({
            message: `Review for ISBN ${isbn} by ${reviewer} deleted successfully.`
        });
    } else {
        return res.status(404).json({
            message: "No review found for this user."
        });
    }
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
