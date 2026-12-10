

import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import type { Config } from "./config.js";
import { errorHandler } from "./transport/middlewares/error-handler.js";

export function createApp(config: Config) {
	const app = express();

	app.use(cors({ origin: config.crossOrigin, credentials: true }));
	app.use(express.json());
	app.use(cookieParser());

	
	app.use(errorHandler)
	return app;
}