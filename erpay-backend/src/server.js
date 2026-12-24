import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);



import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Home Route
app.get("/", (req, res) => {
  res.send("ERPAY Backend is running!");
});

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "ERPAY API is healthy",
  });
});

// Employee Routes
app.use("/api/employees", employeeRoutes);
app.use("/api/attendance", attendanceRoutes);
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`ERPAY server running on port ${PORT}`);
  });
};

startServer();
