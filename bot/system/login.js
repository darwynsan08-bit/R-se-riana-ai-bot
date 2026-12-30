const fs = require("fs").promises;
const path = require("path");
const login = require("ws3-fca");
const { system_handler, onLoadCommands } = require("./process");
const loadModule = require("./load");
const loadCommands = loadModule.loadCommands || (async () => {});
const loadFriends = loadModule.loadFriends || (async () => {});
require("./design/terminal");

async function start_facebook_login() {
    try {
        const appStatePath = path.join(__dirname, "..", "appstate.json");
        const appStateData = await fs.readFile(appStatePath, "utf8");
        const appState = JSON.parse(appStateData);
        const loading = global.design && typeof global.design.login === "function"
            ? await global.design.login()
            : null;

        login({ appState }, async (err, api) => {
            if (loading) clearInterval(loading);

            if (err) {
                console.error("Facebook login failed:", err);
                return;
            }

            try {
                await loadCommands({ api });
                if (typeof onLoadCommands === "function") {
                    await onLoadCommands({ api });
                }
                await loadFriends({ api });

                if (typeof api.setOptions === "function") {
                    api.setOptions({
                        listenEvents: true,
                        online: false,
                        autoMarkDelivery: false
                    });
                }

                api.listenMqtt(async (mqttErr, event) => {
                    if (mqttErr) {
                        console.error("MQTT error, restarting:", mqttErr);
                        process.exit(2);
                    }

                    try {
                        await system_handler({ api, event });
                    } catch (error) {
                        console.error("System handler error:", error);
                    }
                });
            } catch (initError) {
                console.error("Initialization error:", initError);
            }
        });
    } catch (error) {
        console.error("Failed to read or parse appstate.json:", error);
    }
}

module.exports = start_facebook_login;
