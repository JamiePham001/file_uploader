const express = require("express");
const passport = require("passport");
const controller = require("../controllers/index.js");

const indexRouter = express.Router();

// protects route from uesrs without a valid session. If not, req.user will be undefined
const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.redirect("/");
};

indexRouter.get("/", controller.getIndex);

indexRouter.get("/register", controller.getRegister);
indexRouter.post("/register", controller.postRegister);

indexRouter.get("/logout", ensureAuthenticated, controller.logout);

indexRouter.get("/login", controller.getLogin);
indexRouter.post(
  "/login",
  passport.authenticate("local", {
    failureRedirect: "/login",
    successRedirect: "/",
  }),
  controller.postLogin
);

module.exports = indexRouter;
