const express = require("express");
const multer = require("multer");
const controller = require("../controllers/upload");

const multerRouter = express.Router();

// Use memory storage since we're uploading to Cloudinary
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.redirect("/");
};

multerRouter.post(
  "/",
  ensureAuthenticated,
  upload.array("files", 12), // creates req.files to be used by the controller
  controller.postUpload
);

module.exports = multerRouter;
