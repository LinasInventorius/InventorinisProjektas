import dotenv from "dotenv";

const environment = process.env.NODE_ENV || "development";

dotenv.config({
  path: `.env.${environment}`,
});

const config = {
  environment,
  port: Number(process.env.PORT),
  baseUrl: process.env.BASE_URL,

  jwt: {
    secret: process.env.JWT_SECRET,
    issuer: "jwt-teaching-api",
    audience: "jwt-teaching-client",
    expiresIn: "15m",
  },
};

export default config;
