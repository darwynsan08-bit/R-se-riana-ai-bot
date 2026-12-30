const Gemini_AI = async () => "";
const Linux_Admin = async () => ({});
const Linux_NLP = async () => ({});

const commands = new Map();

async function onLoadCommands() {
  return true;
}

async function system_handler({ api, event }) {
  if (!event || !event.threadID) return;
  console.log("EVENT_IN:", event.type, "sender:", event.senderID, "body:", event.body);
  if (event.senderID && api && typeof api.getCurrentUserID === "function") {
    const botId = api.getCurrentUserID();
    if (String(event.senderID) === String(botId)) return;
  }

  try {
    const body = (event.body || "").trim();
    if (!body) return;

    const cfgPrefix = (global.config && global.config.prefix) ? String(global.config.prefix).trim() : "";
    const hasPrefix = cfgPrefix ? body.startsWith(cfgPrefix) : false;
    const rawCmd = hasPrefix ? body.slice(cfgPrefix.length).trim() : body;
    const [cmdName, ...args] = rawCmd.split(/\s+/);
    const key = (cmdName || "").toLowerCase();

    const command = (global.commands && typeof global.commands.get === "function")
      ? global.commands.get(key)
      : commands.get(key);

    if (command && typeof command.run === "function") {
      await command.run({ api, event, args });
      return;
    }

    if (key === "ping" || key === "test") {
      await api.sendMessage("شغال تمام ✅", event.threadID, event.messageID);
      return;
    }

    if (hasPrefix || event.isGroup === false) {
      await api.sendMessage(`وصلت رسالتك: ${body}`, event.threadID, event.messageID);
    }
  } catch (err) {
    console.error("system_handler error:", err);
  }
}

module.exports = {
  system_handler,
  onLoadCommands
};
