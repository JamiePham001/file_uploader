const scripts = require("../public/scripts");
const queries = require("../models/queries");
const { user } = require("pg/lib/defaults");

exports.getIndex = (req, res) => {
  res.render("index", { user: req.user });
};

exports.getRegister = (req, res) => {
  res.render("register");
};

exports.postRegister = async (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  const passwordHash = scripts.genPassword(password);

  try {
    const user = await queries.registerUser(username, passwordHash);

    // log user in after registration
    req.login(user, (err) => {
      if (err) {
        console.error("Error logging in after registration: ", err);
        return res.status(500).send("Internal Server Error");
      }
      res.redirect("/");
    });
  } catch (error) {
    console.error("Error registering user: ", error);
    res.status(500).send("Internal Server Error");
  }
};

exports.logout = (req, res) => {
  req.logout((err) => {
    if (err) {
      throw error;
    }
    res.redirect("/");
  });
};

exports.getLogin = (req, res) => {
  res.render("login");
};

exports.postLogin = (err, req, res, next) => {
  if (err) {
    next(err);
  }
  res.redirect("/");
};
