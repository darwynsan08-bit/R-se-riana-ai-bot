const fs = require("fs").promises;
const path = require("path");
const rawLogin = (() => {
  for (const pkg of ["ws3-fca", "@xaviabot/fca-unofficial"]) {
    try {
      const m = require(pkg);
      if (typeof m === "function") return m;
      if (m && typeof m.login === "function") return m.login;
      if (m && typeof m.default === "function") return m.default;
    } catch (_) {}
  }
  return null;
})();
const login = (...args) => {
  if (typeof rawLogin !== "function") {
    const cb = args[args.length - 1];
    const err = new Error("No callable FCA login export found");
    if (typeof cb === "function") return cb(err);
    return Promise.reject(err);
  }
  return rawLogin(...args);
};
const { system_handler, onLoadCommands } = require("./process");
const loadModule = require("./load");
const loadCommands = loadModule.loadCommands || (async () => {});
const loadFriends = loadModule.loadFriends || (async () => {});
require("../../design/terminal");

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
      console.log("MQTT_RAW:", mqttErr ? mqttErr.message : "ok", event && event.type, event && event.senderID, event && event.body);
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
