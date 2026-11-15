const CONFIG = {
    blockAds: true,
    blockTracking: true,
    logRequests: false,
    logMessagePayloads: false,
    antiRecall: false,
    myUid: ""
};

const BLOCK_PATTERNS = [
    "/group/ads",
    "/zpads/",
    "/api/qos/",
    "/zalocloudqos",
    "/tracking",
    "firebaselogging",
    "app-measurement.com",
    "crashlytics.com"
];

function shouldBlock(url) {
    if (!url) return false;
    const u = url.toLowerCase();
    return BLOCK_PATTERNS.some(p => u.includes(p));
}

function hookNodeHttp(moduleName) {
    const mod = require(moduleName);
    const origRequest = mod.request;
    mod.request = function (options, callback) {
        const url = typeof options === "string" ? options : buildUrlFromOptions(options);
        if (CONFIG.logRequests) console.log("[NINJAMOD-PC][net]", url);
        if ((CONFIG.blockAds || CONFIG.blockTracking) && shouldBlock(url)) {
            console.log("[NINJAMOD-PC] blocked", url);
            const req = new (require("events").EventEmitter)();
            req.end = () => {};
            req.write = () => {};
            req.abort = () => {};
            setImmediate(() => req.emit("error", new Error("Blocked by NinjaMod")));
            return req;
        }
        return origRequest.call(mod, options, callback);
    };
}

function buildUrlFromOptions(options) {
    if (!options) return "";
    const protocol = options.protocol || "https:";
    const host = options.hostname || options.host || "";
    const path = options.path || "";
    return `${protocol}//${host}${path}`;
}

function scanPayload(text) {
    if (!CONFIG.logMessagePayloads) return;
    if (typeof text !== "string") return;
    if (text.includes("chat.undo") || text.includes("chat.delete")) {
        console.log("[NINJAMOD-PC][payload]", text.slice(0, 2000));
    }
}

function hookJsonParse() {
    const origParse = JSON.parse;
    JSON.parse = function (text, reviver) {
        scanPayload(text);
        return origParse.call(JSON, text, reviver);
    };
}

function installNodeHooks() {
    try { hookNodeHttp("http"); } catch (e) { console.log("[NINJAMOD-PC] http hook failed", e); }
    try { hookNodeHttp("https"); } catch (e) { console.log("[NINJAMOD-PC] https hook failed", e); }
    try { hookJsonParse(); } catch (e) { console.log("[NINJAMOD-PC] JSON.parse hook failed", e); }
    console.log("[NINJAMOD-PC] Node hooks installed");
}

function findElectronMainContext() {
    Process.enumerateThreads().forEach(() => {});
    return null;
}

setImmediate(() => {
    try {
        if (typeof require === "function") {
            installNodeHooks();
        }
    } catch (e) {
        console.log("[NINJAMOD-PC] not a Node context yet:", e);
    }
});

rpc.exports = {
    setConfig(partial) {
        Object.assign(CONFIG, partial);
        console.log("[NINJAMOD-PC] config updated:", JSON.stringify(CONFIG));
    },
    getConfig() {
        return CONFIG;
    }
};
