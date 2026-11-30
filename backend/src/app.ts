import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { routes } from "./routes";
import { notFound } from "./middlewares/not-found";
import { errorHandler } from "./middlewares/error-handler";
import { isWebOriginAllowed } from "./modules/auth/session";

export const app = express();

app.disable("x-powered-by");

app.use(helmet());
app.use((_request, response, next) => {
  response.vary("Origin");
  next();
});
app.use(cors((request, callback) => {
  const trusted = isWebOriginAllowed(request.headers.origin);
  callback(null, trusted ? { origin: true, credentials: true } : {});
}));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);
