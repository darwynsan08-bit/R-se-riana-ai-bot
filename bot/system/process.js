const Gemini_AI = require("../ai/Gemini_AI");
const Linux_Admin = require("../ai/Linux_Admin");
const Linux_NLP = require("../ai/Linux_AI");

global.commands = global.commands || new Map();

async function onLoadCommands({ api }) {
    for (const cmd of global.commands.values()) {
        if (cmd && typeof cmd.onLoad === "function") {
            await cmd.onLoad({ api });
        }
    }
}

async function system_handler({ api, event }) {
    if (!event) return;

    try {
        if (event.type === "message" || event.type === "message_reply") {
            // 1. أوامر وأدوات المطور (قاعدة البيانات، الرام، الملفات، > / $)
            await Linux_Admin(api, event);

            // 2. العقل اللغوي والتعلم التلقائي (لينكس)
            await Linux_NLP(api, event);

            // 3. شخصية روز (Gemini AI)
            await Gemini_AI(api, event);

            // 4. أوامر البوت العادية من مجلد script/
            const body = (event.body || "").trim();
            const prefix = (global.config && global.config.prefix) || "";
            if (prefix && body.startsWith(prefix)) {
                const withoutPrefix = body.slice(prefix.length).trim();
                const [cmdName, ...args] = withoutPrefix.split(/\s+/);
                const command = global.commands.get(cmdName);
                if (command && typeof command.run === "function") {
                    await command.run({ api, event, args });
                }
            }
        }
    } catch (err) {
        console.error("system_handler error:", err);
    }
}

module.exports = {
    system_handler,
    onLoadCommands
};
