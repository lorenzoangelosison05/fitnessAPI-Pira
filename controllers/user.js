const bcrypt = require("bcrypt");
const User = require("../models/User");
const auth = require("../auth");

module.exports.registerUser = (req, res) => {
  if (!req.body.email || !req.body.email.includes("@")) {
    return res.status(400).send({ error: "Email invalid" });
  }

  if (!req.body.password || req.body.password.length < 8) {
    return res.status(400).send({ error: "Password must be atleast 8 characters" });
  }

  const newUser = new User({
    email: req.body.email,
    password: bcrypt.hashSync(req.body.password, 10)
  });

  return newUser
    .save()
    .then(() => res.status(201).send({ message: "Registered Successfully" }))
    .catch((err) => {
      console.error("Error in saving:", err);
      return res.status(500).send({ error: "Error in save" });
    });
};

module.exports.loginUser = (req, res) => {
  if (!req.body.email || !req.body.email.includes("@")) {
    return res.status(400).send({ error: "Email invalid" });
  }

  return User.findOne({ email: req.body.email })
    .then((result) => {
      if (!result) {
        return res.status(404).send({ error: "No Email Found" });
      }

      const isPasswordCorrect = bcrypt.compareSync(req.body.password, result.password);

      if (!isPasswordCorrect) {
        return res.status(401).send({ message: "Email and password do not match" });
      }

      return res.status(200).send({ access: auth.createAccessToken(result) });
    })
    .catch((err) => {
      console.error("Login error:", err);
      return res.status(500).send({ error: "Login failed" });
    });
};

module.exports.getUserDetails = (req, res) => {
  return User.findById(req.user.id)
    .then((user) => {
      if (!user) return res.status(404).send({ error: "User not found" });

      return res.status(200).send({
        _id: user._id,
        email: user.email
      });
    })
    .catch((err) => {
      console.error("Details error:", err);
      return res.status(500).send({ error: "Failed to retrieve user details" });
    });
};
