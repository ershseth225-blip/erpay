
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";

import employeeroutes from "./routes/employeeroutes.js";
import attendanceroutes from "./routes/attendanceroutes.js";
import authroutes from "./routes/authroutes.js";
import leaveroutes from "./routes/leaveroutes.js";
import payrollroutes from "./routes/payrollroutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("ERPAY Backend is running!");
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "ERPAY API is healthy",
  });
});

app.use("/api/employees", employeeroutes);
app.use("/api/attendance", attendanceroutes);
app.use("/api/auth", authroutes);
app.use("/api/leaves", leaveroutes);
app.use("/api/payroll", payrollroutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`ERPAY server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
