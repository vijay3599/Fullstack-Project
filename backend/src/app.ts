import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { router as authRouter } from "./routes/auth";
import { router as storesRouter } from "./routes/stores";
import { router as adminRouter } from "./routes/admin";
import { router as ownerRouter } from "./routes/owner";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(helmet());
app.use(
	cors({
		origin: true,
		credentials: true,
	})
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
	res.json({ ok: true, service: "store-ratings-api" });
});

app.use("/api/auth", authRouter);
app.use("/api/stores", storesRouter);
app.use("/api/admin", adminRouter);
app.use("/api/owner", ownerRouter);

app.use(errorHandler);

export default app;