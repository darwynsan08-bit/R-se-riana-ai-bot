const fs = require("fs").promises;
const path = require("path");

global.commands = global.commands || new Map();

async function loadCommands() {
    const commandsDir = path.join(__dirname, "../script");
    try {
        await fs.access(commandsDir);
        const files = await fs.readdir(commandsDir);
        global.commands.clear();

        for (const file of files) {
            if (!file.endsWith(".js")) continue;
            const cmd = require(path.join(commandsDir, file));
            if (cmd && cmd.name) {
                global.commands.set(cmd.name, cmd);
            }
        }
        console.log(`Loaded ${global.commands.size} commands from script/`);
    } catch (_) {
        console.log("No extra commands in script/; running Gemini_AI.");
    }
}

async function loadFriends({ api }) {
    if (api && typeof api.getFriendsList === "function") {
        api.getFriendsList((err, list) => {
            if (!err && Array.isArray(list)) {
                console.log(`Friends count: ${list.length}`);
            }
        });
    }
}

module.exports = {
    loadCommands,
    loadFriends
};
