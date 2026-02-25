const jwt = require("jsonwebtoken");

const secret = "fitnessApp";

module.exports.createAccessToken = (user) => {
  const data = {
    id: user._id,
    email: user.email
  };

  return jwt.sign(data, secret, {});
};

module.exports.verify = (req, res, next) => {
  let token = req.headers.authorization;

  if (!token) {
    return res.status(401).send({ auth: "Failed", message: "No token provided" });
  }

  if (!token.startsWith("Bearer ")) {
    return res.status(401).send({ auth: "Failed", message: "Invalid token format" });
  }

  token = token.slice(7);

  jwt.verify(token, secret, (err, decodedToken) => {
    if (err) {
      return res.status(401).send({ auth: "Failed", message: err.message });
    }

    req.user = decodedToken;
    next();
  });
};
