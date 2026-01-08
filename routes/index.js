const express = require("express");
const passport = require("passport");
const controller = require("../controllers/index.js");
const queries = require("../models/queries.js");

const indexRouter = express.Router();

// protects route from uesrs without a valid session. If not, req.user will be undefined
const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.redirect("/");
};

const validateShareLink = async (req, res, next) => {
  const token = req.params.token;

  try {
    const shareLink = await queries.getShareLink(token);

    if (!shareLink) {
      return res.status(404).send("Share link not found");
    }

    if (shareLink.expiresAt < new Date()) {
      return res.status(410).send("Share link has expired");
    }

    next();
  } catch (error) {
    console.error("Error validating share link:", error);
    res.status(500).send("Internal Server Error");
  }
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

indexRouter.post(
  "/file/rename/:id",
  ensureAuthenticated,
  controller.updateFileName
);
indexRouter.post(
  "/file/delete/:id",
  ensureAuthenticated,
  controller.deleteFile
);
indexRouter.get(
  "/file/download/:id",
  ensureAuthenticated,
  controller.downloadFile
);

indexRouter.post("/file/move/:id", ensureAuthenticated, controller.moveFile);

// This catch-all route must be LAST to avoid matching other routes
indexRouter.get("/:fileId", ensureAuthenticated, controller.getFile);

indexRouter.get(
  "/folder/:id/share",
  ensureAuthenticated,
  controller.newShareLink
);

indexRouter.get("/share/:token", validateShareLink, controller.getSharedFolder);

module.exports = indexRouter;
