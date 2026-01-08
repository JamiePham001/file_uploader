const scripts = require("../public/scripts");
const queries = require("../models/queries");
const { user } = require("pg/lib/defaults");
const { body, validationResult } = require("express-validator");
const fs = require("fs").promises;
const https = require("https");
const cloudinary = require("cloudinary").v2;

// Configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

exports.getIndex = async (req, res) => {
  const currentFolder = null; // Root folder

  let files = [];
  let pageFolders = [];
  let allFolders = [];
  let pathArray = [];

  if (req.user) {
    files = await queries.getFilesByFolderId(req.user.id, null);
    pageFolders = await queries.getFoldersByParentId(
      req.user.id,
      currentFolder
    );
    allFolders = await queries.getFoldersByOwnerId(req.user.id);
    pathArray = await scripts.folderPath([], currentFolder);
    console.log("User Files", files);
  }

  res.render("index", {
    user: req.user,
    files: files,
    folders: pageFolders,
    allFolders: allFolders,
    currentFolderId: currentFolder,
    folderPath: pathArray,
    shareUrl: null,
  });
};

exports.getRegister = (req, res) => {
  res.render("register");
};

const validateRegisterInputs = [
  body("username")
    .isLength({ min: 3 })
    .withMessage("Username must be at least 3 characters")
    .isAlphanumeric()
    .withMessage("Username must contain only letters and numbers")
    .custom(async (username) => {
      // Your existing duplicate check query
      const userExists = await queries.checkUsernameExists(username);
      if (userExists) {
        throw new Error("Username already exists");
      }
      return true; // Validation passed
    }),
  body("password")
    .isLength({ min: 3 })
    .withMessage("Password must be at least 6 characters"),
];

exports.postRegister = [
  validateRegisterInputs,
  async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;
    const passwordHash = scripts.genPassword(password);
    const userExists = await queries.getUserByUsername(username);

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).render("register", {
        errors: errors.array(),
        formData: req.body,
      });
    }

    if (userExists) {
      return res.status(400).render("register", {
        errors: [{ msg: "Username already exists" }],
        formData: req.body,
      });
    }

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
  },
];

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
    res.send({ message: "Login failed" });
    next(err);
  }
  res.redirect("/");
};

exports.getFile = async (req, res) => {
  const fileId = parseInt(req.params.fileId);

  if (isNaN(fileId)) {
    return res.status(400).send("Invalid file ID");
  }

  try {
    const file = await queries.getFileById(fileId);
    if (!file || file.ownerId !== req.user.id) {
      return res.status(403).send("Access denied");
    }
    res.render("fileInfo", { user: req.user, file: file });
  } catch (error) {
    console.error("Error fetching file:", error);
    res.status(500).send("Internal Server Error");
  }
};

exports.updateFileName = async (req, res) => {
  const fileId = parseInt(req.params.id);
  const newName = req.body.newFileName;
  try {
    // Get the file BEFORE updating to capture the old name
    const file = await queries.getFileById(fileId);

    // Update the database with the new name
    await queries.updateFileName(fileId, newName);

    const redirectId = file.folderId ? file.folderId : null;
    res.redirect(redirectId ? "/folder/" + redirectId : "/");
  } catch (error) {
    console.error("Error updating file name:", error);
    res.status(500).send("Internal Server Error");
  }
};

exports.deleteFile = async (req, res) => {
  const fileId = parseInt(req.params.id);
  try {
    const file = await queries.getFileById(fileId);
    const redirectId = file.folderId ? file.folderId : null;
    const public_id = file.cloudData.public_id;
    // Delete the physical file from the filesystem
    try {
      await cloudinary.uploader.destroy(public_id);
    } catch (error) {
      console.error(
        `Error deleting physical file: uploads/${public_id}`,
        error
      );
      // Continue with database deletion even if file doesn't exist
    }

    // Delete the file record from database
    await queries.deleteFileById(fileId);
    res.redirect(redirectId ? "/folder/" + redirectId : "/");
  } catch (error) {
    console.error("Error deleting file:", error);
    res.status(500).send("Internal Server Error");
  }
};

exports.downloadFile = async (req, res) => {
  const fileId = parseInt(req.params.id);

  try {
    const file = await queries.getFileById(fileId);
    if (!file || file.ownerId !== req.user.id) {
      return res.status(403).send("Access denied");
    }

    // Construct Cloudinary URL (without fl_attachment)
    const cloudinaryUrl = `https://res.cloudinary.com/dpypygitd/image/upload/v${file.cloudData.version}/file_uploader/${file.cloudData.display_name}.${file.cloudData.format}`;

    // Set headers to force download with original filename
    res.setHeader("Content-Disposition", `attachment; filename="${file.name}"`);
    res.setHeader("Content-Type", "application/octet-stream");

    // Fetch file from Cloudinary and pipe to response
    https
      .get(cloudinaryUrl, (cloudinaryResponse) => {
        cloudinaryResponse.pipe(res);
      })
      .on("error", (error) => {
        console.error("Error fetching from Cloudinary:", error);
        res.status(500).send("Error downloading file");
      });
  } catch (error) {
    console.error("Error downloading file:", error);
    res.status(500).send("Internal Server Error");
  }
};

exports.moveFile = async (req, res) => {
  const redirectId = req.body.currentFolderId;
  const fileId = parseInt(req.params.id);
  const newFolderId =
    req.body.folderSelect === "null" ? null : parseInt(req.body.folderSelect);

  try {
    await queries.moveFile(fileId, newFolderId);

    res.redirect(redirectId ? "/folder/" + redirectId : "/");
  } catch (error) {
    console.error("Error moving file:", error);
    res.status(500).send("Internal Server Error");
  }
};

exports.newShareLink = async (req, res) => {
  const folderId = parseInt(req.params.id);

  const shareLink = await queries.newShareLink(
    folderId,
    req.user.id,
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  ); // Expires in 7 days

  const shareUrl = `${req.protocol}://${req.get("host")}/share/${shareLink.id}`;

  res.send({ shareUrl: shareUrl });
};

exports.getSharedFolder = async (req, res) => {
  const token = req.params.token;

  try {
    const shareLink = await queries.getShareLink(token);
    const folder = shareLink.folder;
    if (!shareLink) {
      return res.status(404).send("Share link not found or expired");
    }
    const files = await queries.getFilesByFolderId(
      shareLink.folderId,
      shareLink.createdBy
    );

    res.render("folderShare", { files: files, folder: folder });
  } catch (error) {}
};
