import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { generateToken } from "../utils/generateToken.js";

const createWatchList = async (userId) => {
  try {
    const watchList = await prisma.watchlist.create({
      data: {
        userId,
      },
      include: {
        user: true,
      },
    });
    return watchList;
  } catch (error) {
    throw error;
  }
};

async function register(req, res) {
  const { username, email, password } = req.body;

  try {
    const userExists = await prisma.user.findFirst({
      where: {
        OR: [
          {
            username: username,
          },
          {
            email: email,
          },
        ],
      },
    });
    if (userExists) {
      // Fix with validation
      return res.status(409).json({
        message:
          userExists.username === username
            ? "Email has already been taken"
            : "Username has already been taken",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPw = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        username: username,
        email: email,
        password: hashedPw,
      },
      include: {
        watchlist: {
          include: {
            user: false,
          },
        },
      },
    });

    if (!user)
      return res
        .status(400)
        .json({ message: "Something went wrong while registering user" });

    const watchList = await createWatchList(user.id);
    const token = generateToken(user.id, res);
    res.status(201).json({
      message: "User created successfully",
      data: {
        id: user.id,
        email: user.email,
        username: user.username,
        watchList,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function login(req, res) {
  const { email, password } = req.body;
  try {
    const findUser = await prisma.user.findUnique({ where: { email: email } });
    if (!findUser)
      return res.status(401).json({ message: "Invalid email or password" });

    const matched = await bcrypt.compare(password, findUser.password);
    if (!matched)
      return res.status(401).json({ message: "Invalid email or password" });

    const token = generateToken(findUser.id, res);
    res.status(200).json({
      message: "User logged in",
      data: {
        id: findUser.id,
        email: findUser.email,
        username: findUser.username,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function logout(req, res) {
  res.cookie("token", "", {
    httpOnly: true,
    maxAge: 0,
  });

  res.status(200).json({ message: "Logged out succesfully" });
}

async function whoami(req, res) {
  const table = users;
  if (!req.user) res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;
  try {
    const findUser = await prisma.user.findUnique({ where: { id: id } });
    if (!findUser) res.status(401).json({ message: "Unauthorized" });
    return res.status(200).json({
      message: "User is logged in",
      data: {
        id: findUser.id,
        email: findUser.email,
        username: findUser.username,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function deleteUser(req, res) {
  if (!req.user) res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;

  try {
    const findUser = await prisma.user.findUnique({ where: { id: id } });
    if (!findUser) res.status(401).json({ message: "Unauthorized" });
    await prisma.user.delete({ where: { id: id } });
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export { register, login, logout, whoami, deleteUser };
