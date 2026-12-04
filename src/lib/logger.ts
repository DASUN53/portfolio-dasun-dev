import pino from "pino";

export const logger = pino({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  redact: {
    paths: [
      "password",
      "passwordHash",
      "token",
      "authorization",
      "cookie",
      "secret",
      "*.password",
      "*.passwordHash",
      "*.token",
      "headers.authorization",
      "headers.cookie",
    ],
    censor: "[REDACTED]",
  },
  base: {
    service: "dasun-portfolio",
  },
});
