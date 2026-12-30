const fs = require("fs");
const path = require("path");

const Gemini_AI = async () => "";
const Linux_Admin = async () => ({});
const Linux_NLP = async () => ({});

const commands = new Map();

function getConfig() {
  if (global.config && typeof global.config === "object") return global.config;
  try {
    const cfgPath = path.join(__dirname, "../../config.json");
    return JSON.parse(fs.readFileSync(cfgPath, "utf8"));
  } catch (_) {
    return {};
  }
}

async function safeSend(api, text, threadID, _messageID) {
  try {
    if (!api || typeof api.sendMessage !== "function") return;
    await new Promise((resolve, reject) => {
      const cb = (err, info) => {
        if (err) reject(err);
        else resolve(info);
      };
      const maybePromise = api.sendMessage(String(text), String(threadID), cb);
      if (maybePromise && typeof maybePromise.then === "function") {
        maybePromise.then(resolve).catch(reject);
      }
    });
  } catch (err) {
    console.error("SEND_ERR:", err);
  }
}

async function onLoadCommands() {
  return true;
}

async function system_handler({ api, event }) {
  if (!event || !event.threadID) return;
  console.log("EVENT_IN:", event.type, "sender:", event.senderID, "body:", event.body);

  if (event.type !== "message" && event.type !== "message_reply") return;

  if (event.senderID && api && typeof api.getCurrentUserID === "function") {
    const botId = api.getCurrentUserID();
    if (String(event.senderID) === String(botId)) return;
  }

  try {
    const body = (event.body || "").trim();
    if (!body) return;

    const cfg = getConfig();
    const prefixes = Array.isArray(cfg.prefixes) && cfg.prefixes.length
      ? cfg.prefixes.map(String)
      : [String(cfg.prefix || "-")];

    const matchedPrefix = prefixes.find((p) => p && body.startsWith(p));
    const hasPrefix = Boolean(matchedPrefix);
    const rawCmd = hasPrefix ? body.slice(matchedPrefix.length).trim() : body;
    const [cmdName, ...args] = rawCmd.split(/\s+/);
    const key = (cmdName || "").toLowerCase();

    if (key === "prefix" && !hasPrefix) {
      await safeSend(api, `البادئة الحالية: ${prefixes.join(" | ")}`, event.threadID, event.messageID);
      return;
    }

    const command = (global.commands && typeof global.commands.get === "function")
      ? global.commands.get(key)
      : commands.get(key);

    if (command && typeof command.run === "function") {
      await command.run({ api, event, args, prefix: matchedPrefix || prefixes[0] });
      return;
    }

    if (hasPrefix && (key === "ping" || key === "test")) {
      await safeSend(api, "شغال تمام ✅", event.threadID, event.messageID);
      return;
    }

    if (hasPrefix && key === "uptime") {
      const mins = Math.floor(process.uptime() / 60);
      await safeSend(api, `مدة التشغيل: ${mins} دقيقة ✅`, event.threadID, event.messageID);
      return;
    }

    if (hasPrefix && key === "help") {
      const p = matchedPrefix || prefixes[0];
      await safeSend(api, `الأوامر: ${p}ping ، ${p}uptime ، ${p}help ، prefix`, event.threadID, event.messageID);
      return;
    }

    if (hasPrefix) {
      await safeSend(api, `وصلت رسالتك: ${body}`, event.threadID, event.messageID);
    }
  } catch (err) {
    console.error("system_handler error:", err);
  }
}

module.exports = {
  system_handler,
  onLoadCommands
};
