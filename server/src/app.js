import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config({
  path: "./.env",
});
const app = express();
//middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

//routes
import userRoutes from "./routes/user.routes.js";
import twoFactorAuthRoutes from "./routes/twoFactorAuth.routes.js";

app.use("/api/v1/users", userRoutes);
app.use("/api/v1/2fa", twoFactorAuthRoutes);


export { app };
