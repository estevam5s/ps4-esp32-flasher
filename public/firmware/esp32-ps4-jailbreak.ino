#include <WiFi.h>
#include <DNSServer.h>
#include <WebServer.h>
#include <LittleFS.h>

// ---- CONFIGURACAO ----
const char* WIFI_SSID     = "PS4-JB";
const char* WIFI_PASSWORD = "12345678";
// ----------------------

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

  // Guia do Usuario do PS4 redireciona para o exploit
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
  Serial.println("\n[PS4-JB] Iniciando...");

  // Monta o sistema de arquivos
  if (!LittleFS.begin(true)) {
    Serial.println("[PS4-JB] ERRO: LittleFS falhou!");
    return;
  }
  Serial.println("[PS4-JB] LittleFS OK");

  // Lista arquivos no LittleFS
  File root = LittleFS.open("/");
  File f = root.openNextFile();
  int count = 0;
  size_t total = 0;
  while (f) {
    Serial.printf("  [FILE] %-25s %d bytes\n", f.name(), f.size());
    total += f.size();
    count++;
    f = root.openNextFile();
  }
  Serial.printf("[PS4-JB] %d arquivos (%d KB)\n", count, total / 1024);

  // Cria o Access Point WiFi
  WiFi.mode(WIFI_AP);
  WiFi.softAPConfig(AP_IP, AP_IP, SUBNET);
  WiFi.softAP(WIFI_SSID, WIFI_PASSWORD);
  Serial.printf("[PS4-JB] WiFi AP: %s / %s\n", WIFI_SSID, WIFI_PASSWORD);
  Serial.printf("[PS4-JB] IP: %s\n", WiFi.softAPIP().toString().c_str());

  // DNS: redireciona TUDO para o ESP32
  dnsServer.start(DNS_PORT, "*", AP_IP);
  Serial.println("[PS4-JB] DNS ativo (captura tudo)");

  // HTTP: serve os arquivos do exploit
  webServer.onNotFound(handleFile);
  webServer.begin();
  Serial.println("[PS4-JB] HTTP ativo na porta 80");

  Serial.println("[PS4-JB] Pronto! Conecte o PS4 ao WiFi 'PS4-JB'");
}

void loop() {
  dnsServer.processNextRequest();
  webServer.handleClient();
}
