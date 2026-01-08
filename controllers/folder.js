const queries = require("../models/queries");
const scripts = require("../public/scripts");
const { all } = require("../routes");

exports.getFolder = async (req, res) => {
  const currentFolder = parseInt(req.params.folderId); // folder id from URL

  let files = [];
  let pageFolders = [];
  let allFolders = [];

  try {
    files = await queries.getFilesByFolderId(req.user.id, currentFolder);
    pageFolders = await queries.getFoldersByParentId(
      req.user.id,
      currentFolder
    );
    folderName = (await queries.getFolderById(currentFolder)).name;
    allFolders = await queries.getFoldersByOwnerId(req.user.id);
    const pathArray = await scripts.folderPath([], currentFolder);

    res.render("folderContents", {
      user: req.user,
      files: files,
      folders: pageFolders,
      allFolders: allFolders,
      currentFolderId: currentFolder,
      folderPath: pathArray,
      folderName: folderName,
      shareUrl: null,
    });
  } catch (error) {
    console.error("Error fetchinf folder contents", error);
    res.status(500).send("Internal Server Error");
  }
};

exports.postCreateFolder = async (req, res) => {
  const folderName = req.body.folderName;
  const parentId = req.body.parentId ? parseInt(req.body.parentId) : null;

  try {
    await queries.createFolder(req.user.id, folderName, parentId);
    res.redirect(parentId ? `/folder/${parentId}` : "/");
  } catch (error) {
    console.error("Error creating folder:", error);
    res.status(500).send("Internal Server Error");
  }
};

exports.updateFolderName = async (req, res) => {
  const folderId = parseInt(req.params.id);
  const newName = req.body.newFolderName;
  try {
    await queries.updateFolderName(folderId, newName);
    const folder = await queries.getFolderById(folderId);
    const redirectId = folder.parentId ? folder.parentId : null;
    res.redirect(redirectId ? "/folder/" + redirectId : "/");
  } catch (error) {
    console.error("Error updating folder name:", error);
    res.status(500).send("Internal Server Error");
  }
};

exports.deleteFolder = async (req, res) => {
  const folderId = parseInt(req.params.id);
  try {
    const folder = await queries.getFolderById(folderId);
    const redirectId = folder.parentId ? folder.parentId : null;
    await queries.deleteFolderById(folderId);
    res.redirect(redirectId ? "/folder/" + redirectId : "/");
  } catch (error) {
    console.error("Error deleting folder:", error);
    res.status(500).send("Internal Server Error");
  }
};
