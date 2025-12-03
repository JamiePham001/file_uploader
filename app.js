require("dotenv").config();
const expressSession = require("express-session");
const { PrismaSessionStore } = require("@quixo3/prisma-session-store");
const { PrismaClient } = require("@prisma/client");
const express = require("express");
const path = require("node:path");
const passport = require("passport");
const indexRouter = require("./routes/index.js");
const queries = require("./models/queries.js");

const app = express();

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(
  expressSession({
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000, // ms
    },
    secret: "a santa at nasa",
    resave: true,
    saveUninitialized: true,
    store: new PrismaSessionStore(new PrismaClient(), {
      checkPeriod: 2 * 60 * 1000, //ms
      dbRecordIdIsSessionId: true,
      dbRecordIdFunction: undefined,
    }),
  })
);

passport.use(
  new localStrategy((username, password, done) => {
    queries
      .getUserByUsername(username)
      .then((user) => {
        const userInfo = user.rows[0];
        if (!userInfo) {
          return done(null, false, { message: "Incorrect username" });
        }

        const isValid = scripts.validPassword(password, userInfo.password);

        if (isValid) {
          return done(null, userInfo);
        } else {
          return done(null, false, { message: "Incorrect password" });
        }
      })
      .catch((err) => done(err));
  })
);

passport.serializeUser((user, done) => done(null, user.id));

passport.deserializeUser(async (id, done) => {
  try {
    const { rows } = await queries.getUserById(id);
    const user = rows[0];
    done(null, user);
  } catch (error) {
    done(error);
  }
});

app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {
  console.log("Session ID:", req.sessionID);
  console.log("Authenticated:", req.isAuthenticated());
  console.log("User:", req.user);
  next();
});

app.use("/", indexRouter);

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
