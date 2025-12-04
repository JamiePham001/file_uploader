const { prisma } = require("./prisma");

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

module.exports = {
  registerUser,
  getUserByUsername,
  getUserById,
};
