import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import {
  errorHandler,
  notFoundHandler,
} from "../middlewares/error.middleware.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
import routes from "../routes/index.js";
app.use("/api/v1", routes);

// Not Found Handler (harus setelah semua routes)
app.use(notFoundHandler);

// Global Error Handler (harus di akhir)
app.use(errorHandler);

export default app;
