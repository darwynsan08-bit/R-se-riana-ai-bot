const path = require("path");
const mongoose = require("mongoose");
const express = require("express");

const config = require(path.join(__dirname, "config.json"));

global.config = {
    ...config,
    GEMINI_AI_KEYS: Array.isArray(config.GEMINI_AI_KEYS)
        ? config.GEMINI_AI_KEYS.filter(Boolean)
        : []
};

const start_facebook_login = require("./bot/system/login");

async function startServer() {
    const app = express();
    const port = process.env.PORT || 3000;

    app.get("/", (req, res) => {
        res.status(200).send("Rose / Zero Bot is running");
    });

    app.listen(port, () => {
        console.log(`HTTP server listening on port ${port}`);
    });
}

async function main() {
    try {
        await startServer();

        if (global.config.mongoURI) {
            await mongoose.connect(global.config.mongoURI);
            console.log("Connected to MongoDB");
        }

        await start_facebook_login();
    } catch (err) {
    console.error("MongoDB disabled (running in offline/memory mode)");
        process.exit(1);
    }
}

main();
