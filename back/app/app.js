import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors"

// import router from "./presentation/routes/index.js";
import config from "./core/config.js";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

// app.use(router);

// Centralizuotas klaidų apdorojimas
app.use((err, req, res, _next) => {
  return res.status(err.status || 500).json({
    error:
      err.status && err.status < 500 ? err.message : "Internal server error",
  });
});

app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
  console.log(`Environment: ${config.environment}`);
  console.log(`Base URL: ${config.baseUrl}`);
});