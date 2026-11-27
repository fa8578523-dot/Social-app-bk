import { createServer } from "node:http";
import { createApp } from "./app.js";
import mongoose from "mongoose";
import connectDB from "./lib/db/database.js";
import { env } from "./lib/config/env.js";

const app = createApp();

const server = createServer(app);

const PORT = env.port;

async function startServer() {
    try {
        await connectDB();

        server.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start application:", error);
        process.exit(1);
    }
}

async function shutdown(signal: string) {
    console.log(`${signal} received. Shutting down server...`);

    server.close(async (error) => {
        try {
            await mongoose.disconnect();

            console.log("MongoDB disconnected");
            console.log("Server closed");

            process.exitCode = error ? 1 : 0;
        } catch (err) {
            console.error("Error disconnecting MongoDB:", err);
            process.exitCode = 1;
        }
    });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
    console.error("Unhandled Rejection:", reason);
});

startServer();