require("dotenv").config();
const { prisma } = require("./models/prisma.js");
const express = require("express");
const app = express();
const path = require("node:path");
const passport = require("passport");
const expressSession = require("express-session");
const { PrismaSessionStore } = require("@quixo3/prisma-session-store");
const localStrategy = require("passport-local").Strategy;
const indexRouter = require("./routes/index");
const multerRouter = require("./routes/multer");
const folderRouter = require("./routes/folders");
const queries = require("./models/queries");
const scripts = require("./public/scripts");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(
  expressSession({
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000, // ms
    },
    secret: process.env.SESSION_SECRET,
    resave: true,
    saveUninitialized: true,
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000, //ms
      dbRecordIdIsSessionId: true,
      dbRecordIdFunction: undefined,
    }),
  })
);
// Runs when you call passport.authenticate() in the login route
// verifies user login credentials
passport.use(
  new localStrategy(async (username, password, done) => {
    try {
      const user = await queries.getUserByUsername(username);

      if (!user) {
        return done(null, false, { message: "Incorrect username" });
      }

      const isValid = scripts.validPassword(password, user.passwordHash);

      if (isValid) {
        return done(null, user);
      } else {
        return done(null, false, { message: "Incorrect password" });
      }
    } catch (err) {
      return done(err);
    }
  })
);

// stores the user ID into the session when logged in
passport.serializeUser((user, done) => done(null, user.id));
// runs on every request after login
// readers the user ID from the session, fetches user from database and attaches to req.user
passport.deserializeUser(async (id, done) => {
  try {
    const user = await queries.getUserById(id);
    done(null, user);
  } catch (error) {
    done(error);
  }
});

//  hooks Passport into the request pipeline
app.use(passport.initialize());
// integrates with express-session to handle persistent login sessions
app.use(passport.session());

app.use((req, res, next) => {
  console.log("Session ID:", req.sessionID);
  console.log("Authenticated:", req.isAuthenticated());
  console.log("User:", req.user);
  next();
});

app.use("/", indexRouter);
app.use("/upload", multerRouter);
app.use("/folder", folderRouter);

// Separate error handler (optional, add at the end)
multerRouter.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Upload failed");
});

app.use((req, res, next) => {
  const err = new Error("Not Found");
  err.status = 404;
  next(err);
});

app.use((err, req, res, next) => {
  res.status(err.status || 500);
  res.render("error", { error: err });
});

app.listen(3000, (error) => {
  if (error) {
    throw error;
  }

  console.log("Server is running on http://localhost:3000");
});
