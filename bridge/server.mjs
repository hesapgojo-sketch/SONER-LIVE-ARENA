import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { TikTokLiveConnection, WebcastEvent, ControlEvent } from "tiktok-live-connector";

const PORT = Number(process.env.PORT || 8787);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ALLOWED_ORIGIN = "https://hesapgojo-sketch.github.io";
let connection = null;
let connectedUser = "";
const clients = new Set();

function send(res, event) {
  res.write(`data: ${JSON.stringify(event)}\n\n`);
}
function broadcast(event) {
  for (const res of clients) send(res, event);
}
function corsOrigin(req) {
  const origin = req.headers.origin || "";
  if (origin === ALLOWED_ORIGIN || origin === `http://127.0.0.1:${PORT}` || origin === `http://localhost:${PORT}`) return origin;
  return "";
}
function json(req, res, status, body) {
  const allowed = corsOrigin(req);
  const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
  if (allowed) { headers["Access-Control-Allow-Origin"] = allowed; headers["Vary"] = "Origin"; }
  res.writeHead(status, headers);
  res.end(JSON.stringify(body));
}
const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url, `http://127.0.0.1:${PORT}`).pathname;
  if (req.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
    try { const html = await readFile(resolve(ROOT, "index.html")); res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }); return res.end(html); } catch { return json(req, res, 500, { error: "index.html bulunamadı" }); }
  }
  const origin = req.headers.origin || "";
  if (origin && !corsOrigin(req)) return json(req, res, 403, { error: "Origin not allowed" });
  if (req.method === "OPTIONS") return json(req, res, 204, {});
  if (req.url === "/health" && req.method === "GET") return json(req, res, 200, { ok: true, connected: !!connection, username: connectedUser });
  if (req.url === "/events" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "Connection": "keep-alive", "Access-Control-Allow-Origin": corsOrigin(req) || "null", "Vary": "Origin" });
    res.write(": connected\n\n");
    clients.add(res);
    req.on("close", () => clients.delete(res));
    send(res, { type: "status", connected: !!connection, username: connectedUser });
    return;
  }
  if (req.url === "/connect" && req.method === "POST") {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    let body;
    try { body = JSON.parse(raw); } catch { return json(req, res, 400, { error: "Invalid JSON" }); }
    const username = String(body.username || "").trim().replace(/^@/, "");
    if (!/^[a-zA-Z0-9._]{2,30}$/.test(username)) return json(req, res, 400, { error: "TikTok kullanıcı adı geçersiz." });
    try {
      if (connection) { try { await connection.disconnect(); } catch {} }
      connection = new TikTokLiveConnection(username, { enableExtendedGiftInfo: true });
      connectedUser = username;
      connection.on(ControlEvent.CONNECTED, state => broadcast({ type: "status", connected: true, username, roomId: state.roomId }));
      connection.on(ControlEvent.DISCONNECTED, info => broadcast({ type: "status", connected: false, username, reason: info?.reason || "" }));
      connection.on(ControlEvent.ERROR, err => broadcast({ type: "error", message: String(err?.info || err?.exception || err) }));
      connection.on(WebcastEvent.FOLLOW || "follow", data => {
        const user = data.user?.uniqueId || data.user?.nickname || "izleyici";
        broadcast({ type: "follow", user });
      });
      connection.on(WebcastEvent.CHAT, data => {
        const user = data.user?.uniqueId || data.user?.nickname || "izleyici";
        const comment = String(data.comment || "").slice(0, 180);
        if (comment) broadcast({ type: "chat", user, comment });
      });
      connection.on(WebcastEvent.LIKE, data => {
        const count = Math.max(0, Number(data.likeCount) || 0);
        if (count) broadcast({ type: "like", count });
      });
      connection.on(WebcastEvent.GIFT, data => {
        if (data.giftDetails?.giftType === 1 && !data.repeatEnd) return;
        const user = data.user?.uniqueId || data.user?.nickname || "izleyici";
        const name = data.giftDetails?.giftName || "Hediye";
        const unit = Number(data.giftDetails?.diamondCount) || 0;
        const repeat = Math.max(1, Number(data.repeatCount) || 1);
        const coins = unit * repeat;
        if (coins > 0) broadcast({ type: "gift", user, name, coins });
      });
      await connection.connect();
      broadcast({ type: "status", connected: true, username });
      return json(req, res, 200, { ok: true, username });
    } catch (error) {
      connection = null;
      broadcast({ type: "status", connected: false, username, reason: String(error?.message || error) });
      return json(req, res, 502, { error: String(error?.message || error) });
    }
  }
  return json(req, res, 404, { error: "Not found" });
});
server.listen(PORT, "127.0.0.1", () => console.log(`BİLGİ TAHTI hazır: http://127.0.0.1:${PORT}`));
