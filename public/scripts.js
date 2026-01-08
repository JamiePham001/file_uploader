var crypto = require("crypto");
const queries = require("../models/queries");

exports.validPassword = (password, dbValue) => {
  const [dbHash, salt] = dbValue.split(":");
  var hash = crypto
    .pbkdf2Sync(password, salt, 10000, 64, "sha512")
    .toString("hex");
  return dbHash === hash;
};

exports.genPassword = (password) => {
  var salt = crypto.randomBytes(32).toString("hex");
  var genHash = crypto
    .pbkdf2Sync(password, salt, 10000, 64, "sha512")
    .toString("hex");
  const passwordhash = `${genHash}:${salt}`;
  return passwordhash;
};

exports.timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60,
  };

  for (let [unit, value] of Object.entries(intervals)) {
    const count = Math.floor(seconds / value);
    if (count >= 1) return `${count} ${unit}${count > 1 ? "s" : ""} ago`;
  }
  return "just now";
};

// implement a recursive function to get the full path of a folder
exports.folderPath = async (array, folderId) => {
  if (folderId === null) {
    array.unshift(null);
    return array;
  }

  const folder = await queries.getFolderById(folderId);
  array.unshift(folder);

  if (folder.parentId === null) {
    array.unshift(null);
    return array;
  } else {
    return await exports.folderPath(array, folder.parentId);
  }
};
