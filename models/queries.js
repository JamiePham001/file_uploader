const { user } = require("pg/lib/defaults");
const { prisma } = require("./prisma");
const { getFile } = require("../controllers");

// user related
const registerUser = async (username, passwordHash) => {
  return await prisma.user.create({
    data: {
      username: username,
      passwordHash: passwordHash,
    },
  });
};

const getUserByUsername = async (username) => {
  return await prisma.user.findUnique({
    where: {
      username: username,
    },
  });
};

const getUserById = async (id) => {
  return await prisma.user.findUnique({
    where: {
      id: id,
    },
  });
};

const checkUsernameExists = async (username) => {
  const user = await prisma.user.findUnique({
    where: {
      username: username,
    },
  });
  return !!user;
};

// file related
const userUploads = async (ownerId, name, uid, folderId, size, cloudData) => {
  return await prisma.file.create({
    data: {
      ownerId: ownerId,
      name: name,
      uid: uid,
      folderId: folderId,
      size: size,
      cloudData: cloudData,
    },
  });
};

const getFileById = async (id) => {
  return await prisma.file.findUnique({
    where: {
      id: id,
    },
  });
};

const getFilesByFolderId = async (id, folderId) => {
  return await prisma.file.findMany({
    where: {
      ownerId: id,
      folderId: folderId,
    },
  });
};

const moveFile = async (id, newFolderId) => {
  return await prisma.file.update({
    where: {
      id: id,
    },
    data: {
      folderId: newFolderId,
    },
  });
};

const deleteFileById = async (id) => {
  return await prisma.file.delete({
    where: {
      id: id,
    },
  });
};

const deleteFilesByFolderId = async (folderId) => {
  return await prisma.file.deleteMany({
    where: {
      folderId: folderId,
    },
  });
};

const updateFileName = async (id, newName) => {
  return await prisma.file.update({
    where: {
      id: id,
    },
    data: {
      name: newName,
    },
  });
};

// folder related
const updateFolderName = async (id, newName) => {
  return await prisma.folder.update({
    where: {
      id: id,
    },
    data: {
      name: newName,
    },
  });
};

const getFoldersByParentId = async (ownerId, parentId) => {
  return await prisma.folder.findMany({
    where: {
      ownerId: ownerId,
      parentId: parentId,
    },
  });
};

const getFoldersByOwnerId = async (ownerId) => {
  return await prisma.folder.findMany({
    where: {
      ownerId: ownerId,
    },
  });
};

const getFolderById = async (id) => {
  return await prisma.folder.findUnique({
    where: {
      id: id,
    },
  });
};

const deleteFolderById = async (id) => {
  return await prisma.folder.delete({
    where: {
      id: id,
    },
  });
};

const createFolder = async (ownerId, name, parentId) => {
  return await prisma.folder.create({
    data: {
      ownerId: ownerId,
      name: name,
      parentId: parentId,
    },
  });
};

// Share Link related
const getShareLink = async (token) => {
  return await prisma.shareLink.findUnique({
    where: {
      id: token,
      expiresAt: {
        gte: new Date(),
      },
    },
    include: {
      folder: true,
    },
  });
};

const newShareLink = async (folderId, createdBy, expiresAt) => {
  return await prisma.shareLink.create({
    data: {
      folderId: folderId,
      createdBy: createdBy,
      expiresAt: expiresAt,
    },
  });
};

module.exports = {
  registerUser,
  getFileById,
  getUserByUsername,
  getUserById,
  userUploads,
  moveFile,
  deleteFileById,
  deleteFilesByFolderId,
  updateFileName,
  updateFolderName,
  getFilesByFolderId,
  getFoldersByParentId,
  getFoldersByOwnerId,
  getFolderById,
  checkUsernameExists,
  deleteFolderById,
  createFolder,
  getShareLink,
  newShareLink,
};
