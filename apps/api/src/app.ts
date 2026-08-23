import cors from "cors";
import express from "express";
import { config } from "./config.js";
import { matchRouter } from "./features/matching/match.routes.js";
import { reportRouter } from "./features/reports/report.routes.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";

export const app = express();

app.disable("x-powered-by");
app.use(cors({ origin: config.WEB_ORIGIN }));
app.use(express.json({ limit: "32kb" }));
app.get("/health", (_request, response) => response.json({ status: "ok" }));
app.use("/api/reports", reportRouter);
app.use("/api/matches", matchRouter);
app.use(notFoundHandler);
app.use(errorHandler);
