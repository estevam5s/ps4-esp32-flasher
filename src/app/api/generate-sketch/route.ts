import { NextRequest, NextResponse } from "next/server";

interface SketchConfig {
  ssid: string;
  password: string;
  payload: string;
  autostart: boolean;
  autoStartSeconds: number;
}

function generateSketch(config: SketchConfig): string {
  return `#include <WiFi.h>
#include <DNSServer.h>
#include <WebServer.h>
#include <LittleFS.h>

const char* WIFI_SSID     = "${config.ssid}";
const char* WIFI_PASSWORD = "${config.password}";

const byte   DNS_PORT = 53;
const IPAddress AP_IP(10, 1, 1, 1);
const IPAddress SUBNET(255, 255, 255, 0);

DNSServer dnsServer;
WebServer webServer(80);

String getContentType(String path) {
  if (path.endsWith(".html")) return "text/html";
  if (path.endsWith(".js"))   return "application/javascript";
  if (path.endsWith(".css"))  return "text/css";
  if (path.endsWith(".bin"))  return "application/octet-stream";
  if (path.endsWith(".png"))  return "image/png";
  if (path.endsWith(".appcache")) return "text/cache-manifest";
  return "text/plain";
}

void handleRedirect() {
  webServer.sendHeader("Location", "/host.html");
  webServer.send(302, "text/plain", "");
}

void handleFile() {
  String path = webServer.uri();
  if (path == "/") { handleRedirect(); return; }
  if (path.startsWith("/document")) { handleRedirect(); return; }

  if (!LittleFS.exists(path)) {
    webServer.send(404, "text/plain", "Not found");
    return;
  }

  File file = LittleFS.open(path, "r");
  String ct = getContentType(path);
  webServer.streamFile(file, ct);
  file.close();
}

void setup() {
  Serial.begin(115200);
  Serial.println("\\n[PS4-JB] Iniciando...");

  if (!LittleFS.begin(true)) {
    Serial.println("[PS4-JB] ERRO: LittleFS falhou!");
    return;
  }
  Serial.println("[PS4-JB] LittleFS OK");

  File root = LittleFS.open("/");
  File f = root.openNextFile();
  int count = 0;
  size_t total = 0;
  while (f) {
    Serial.printf("  [FILE] %-25s %d bytes\\n", f.name(), f.size());
    total += f.size();
    count++;
    f = root.openNextFile();
  }
  Serial.printf("[PS4-JB] %d arquivos (%d KB)\\n", count, total / 1024);

  WiFi.mode(WIFI_AP);
  WiFi.softAPConfig(AP_IP, AP_IP, SUBNET);
  WiFi.softAP(WIFI_SSID, WIFI_PASSWORD);
  Serial.printf("[PS4-JB] WiFi AP: %s / %s\\n", WIFI_SSID, WIFI_PASSWORD);
  Serial.printf("[PS4-JB] IP: %s\\n", WiFi.softAPIP().toString().c_str());

  dnsServer.start(DNS_PORT, "*", AP_IP);
  Serial.println("[PS4-JB] DNS ativo (captura tudo)");

  webServer.onNotFound(handleFile);
  webServer.begin();
  Serial.println("[PS4-JB] HTTP ativo na porta 80");
  Serial.println("[PS4-JB] Pronto! Conecte o PS4 ao WiFi '${config.ssid}'");
}

void loop() {
  dnsServer.processNextRequest();
  webServer.handleClient();
}
`;
}

function generateHostHtml(config: SketchConfig): string {
  const payloadName = config.payload === "goldhen" ? "GoldHEN" : "PS4-HEN";
  const payloadFile = config.payload === "goldhen" ? "goldhen.bin" : "hen.bin";

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>PS4 Jailbreak</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<div id="main">
  <h1>PS4 Jailbreak</h1>
  <div id="fw">Detectando firmware...</div>
  <div id="status">Pronto</div>
  <div id="payloads">
    <button class="payload-btn selected" onclick="selectPayload('${payloadFile}', '${payloadName}')" id="btn-primary">
      ${payloadName}
    </button>
  </div>
  <div id="log-area" style="display:none">
    <pre id="log"></pre>
  </div>
  <button id="go" onclick="runExploit()">Iniciar Jailbreak</button>
  <p id="auto">${config.autostart ? `Auto-inicio em <span id="countdown">${config.autoStartSeconds}</span>s` : ""}</p>
  <button id="toggle-log" onclick="toggleLog()">Mostrar Log</button>
</div>
<script>
var selectedPayload = '${payloadFile}';
var selectedName = '${payloadName}';
${config.autostart ? `
var countdown = ${config.autoStartSeconds};
var timer = setInterval(function() {
  countdown--;
  var el = document.getElementById('countdown');
  if (el) el.textContent = countdown;
  if (countdown <= 0) {
    clearInterval(timer);
    runExploit();
  }
}, 1000);
` : ""}
function selectPayload(file, name) {
  selectedPayload = file;
  selectedName = name;
}
function toggleLog() {
  var la = document.getElementById('log-area');
  la.style.display = la.style.display === 'none' ? 'block' : 'none';
}
function runExploit() {
  if (typeof timer !== 'undefined') clearInterval(timer);
  document.getElementById('auto').style.display = 'none';
  var mode = selectedPayload === 'goldhen.bin' ? 'goldhen' : 'hen';
  window.location.href = 'jb.html?log=1&afterglow=run&mode=' + mode;
}
</script>
</body>
</html>`;
}

export async function POST(request: NextRequest) {
  const config: SketchConfig = await request.json();

  const sketch = generateSketch(config);
  const hostHtml = generateHostHtml(config);

  return NextResponse.json({
    sketch,
    hostHtml,
    filename: "esp32-ps4-jailbreak.ino",
    hostFilename: "host.html",
  });
}
