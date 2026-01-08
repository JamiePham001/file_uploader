const express = require("express");
const controller = require("../controllers/folder");

const foldersRouter = express.Router();

// protects route from uesrs without a valid session. If not, req.user will be undefined
const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.redirect("/");
};

foldersRouter.get("/:folderId", ensureAuthenticated, controller.getFolder);

foldersRouter.post(
  "/createFolder",
  ensureAuthenticated,
  controller.postCreateFolder
);

foldersRouter.post(
  "/rename/:id",
  ensureAuthenticated,
  controller.updateFolderName
);

foldersRouter.post("/delete/:id", ensureAuthenticated, controller.deleteFolder);

module.exports = foldersRouter;
