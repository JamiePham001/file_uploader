const express = require("express");
// const passport = require("passport");
const controller = require("../controllers/index.js");

const indexRouter = express.Router();

// protects route from uesrs without a valid session. If not, req.user will be undefined
const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.redirect("/");
};

indexRouter.get("/", controller.getIndex);

module.exports = indexRouter;
