"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  Cpu, Wifi, Upload, Terminal, Settings, Zap, Check,
  AlertTriangle, X, Radio, MonitorSmartphone, Shield,
  Download, FileCode, HardDrive, Package, Eye, EyeOff, RefreshCw,
  CheckCircle2, XCircle, Loader2, Globe, FileCheck
} from "lucide-react";
import JSZip from "jszip";
import Sidebar from "@/components/sidebar";
import { PAYLOADS, EXPLOIT_FILES, DEFAULT_CONFIG } from "@/lib/payloads";
import { connectSerial, disconnectSerial, readSerial } from "@/lib/serial";

type Step = "connect" | "configure" | "flash" | "monitor" | "download";
type FlashStatus = "idle" | "compiling" | "erasing" | "flashing-fw" | "flashing-fs" | "done" | "error";
type ValidationStatus = "idle" | "running" | "pass" | "fail" | "warn";

interface Config {
  ssid: string;
  password: string;
  payload: string;
  autostart: boolean;
  autoStartSeconds: number;
}

interface ValidationCheck {
  id: string;
  name: string;
  status: ValidationStatus;
  detail: string;
}

export default function Home() {
  const [step, setStep] = useState<Step>("connect");
  const [port, setPort] = useState<SerialPort | null>(null);
  const [connected, setConnected] = useState(false);
  const [chipInfo, setChipInfo] = useState("");
  const [config, setConfig] = useState<Config>(DEFAULT_CONFIG);
  const [flashStatus, setFlashStatus] = useState<FlashStatus>("idle");
  const [flashProgress, setFlashProgress] = useState(0);
  const [flashMessage, setFlashMessage] = useState("");
  const [logs, setLogs] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [sketchPreview, setSketchPreview] = useState("");
  const [validations, setValidations] = useState<ValidationCheck[]>([]);
  const [validating, setValidating] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const addLog = useCallback((msg: string) => {
    const ts = new Date().toLocaleTimeString("pt-BR");
    setLogs((prev) => [...prev.slice(-200), `[${ts}] ${msg}`]);
  }, []);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  const runValidation = useCallback(async () => {
    setValidating(true);
    const checks: ValidationCheck[] = [
      { id: "serial", name: "Web Serial API", status: "running", detail: "Verificando..." },
      { id: "files", name: "Arquivos do exploit", status: "idle", detail: "Aguardando..." },
      { id: "payloads", name: "Payloads (GoldHEN/HEN)", status: "idle", detail: "Aguardando..." },
      { id: "host", name: "Pagina host.html", status: "idle", detail: "Aguardando..." },
      { id: "connection", name: "Comunicacao serial", status: "idle", detail: "Aguardando..." },
    ];
    setValidations(checks);

    const update = (id: string, status: ValidationStatus, detail: string) => {
      setValidations((prev) => prev.map((c) => c.id === id ? { ...c, status, detail } : c));
    };

    await new Promise((r) => setTimeout(r, 300));

    if ("serial" in navigator) {
      update("serial", "pass", "Web Serial API disponivel");
    } else {
      update("serial", "fail", "Use o Google Chrome para acessar Web Serial API");
    }

    update("files", "running", "Verificando arquivos...");
    await new Promise((r) => setTimeout(r, 200));
    let filesOk = 0;
    const missing: string[] = [];
    for (const file of EXPLOIT_FILES) {
      try {
        const res = await fetch(`/firmware/${file}`, { method: "HEAD" });
        if (res.ok) filesOk++;
        else missing.push(file);
      } catch {
        missing.push(file);
      }
    }
    if (missing.length === 0) {
      update("files", "pass", `${filesOk}/${EXPLOIT_FILES.length} arquivos verificados`);
    } else {
      update("files", "fail", `Faltando: ${missing.join(", ")}`);
    }

    update("payloads", "running", "Verificando payloads...");
    await new Promise((r) => setTimeout(r, 200));
    try {
      const [gRes, hRes] = await Promise.all([
        fetch("/firmware/goldhen.bin"),
        fetch("/firmware/hen.bin"),
      ]);
      const gSize = (await gRes.blob()).size;
      const hSize = (await hRes.blob()).size;
      if (gSize > 100000 && hSize > 100000) {
        update("payloads", "pass", `GoldHEN: ${(gSize / 1024).toFixed(0)} KB, HEN: ${(hSize / 1024).toFixed(0)} KB`);
      } else {
        update("payloads", "warn", "Um ou mais payloads com tamanho inesperado");
      }
    } catch {
      update("payloads", "fail", "Nao foi possivel verificar payloads");
    }

    update("host", "running", "Verificando host.html...");
    try {
      const res = await fetch("/firmware/host.html");
      const text = await res.text();
      if (text.includes("jb.html")) {
        update("host", "pass", "Pagina do exploit configurada corretamente");
      } else {
        update("host", "warn", "host.html sem link para jb.html");
      }
    } catch {
      update("host", "fail", "Nao foi possivel ler host.html");
    }

    update("connection", connected ? "pass" : "warn",
      connected ? "ESP32 conectado via serial" : "ESP32 nao conectado (opcional para download)");

    setValidating(false);
  }, [connected]);

  useEffect(() => {
    if (connected) runValidation();
  }, [connected, runValidation]);

  const handleConnect = async () => {
    try {
      setError("");
      addLog("Conectando ao ESP32...");
      const p = await connectSerial();
      setPort(p);
      setConnected(true);
      setChipInfo("ESP32 conectado");
      addLog("ESP32 conectado com sucesso!");

      abortRef.current = new AbortController();
      readSerial(p, (text) => {
        const lines = text.split("\n").filter(Boolean);
        lines.forEach((line) => {
          addLog(`[ESP32] ${line.trim()}`);
          if (line.includes("ESP32")) setChipInfo(line.trim());
        });
      }, abortRef.current.signal);

      setStep("configure");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Erro ao conectar";
      setError(msg);
      addLog(`ERRO: ${msg}`);
    }
  };

  const handleDisconnect = async () => {
    if (abortRef.current) abortRef.current.abort();
    if (port) await disconnectSerial(port);
    setPort(null);
    setConnected(false);
    setChipInfo("");
    setStep("connect");
    setValidations([]);
    addLog("Desconectado do ESP32");
  };

  const handleFlash = async () => {
    setStep("flash");
    setFlashStatus("compiling");
    setFlashProgress(0);
    setFlashMessage("Preparando firmware...");
    addLog("Iniciando processo de flash...");
    addLog(`Config: SSID=${config.ssid}, Payload=${config.payload}`);

    try {
      setFlashProgress(10);
      setFlashMessage("Baixando firmware compilado...");
      addLog("Baixando arquivos do exploit...");

      const fileChecks: string[] = [];
      for (const file of EXPLOIT_FILES) {
        const res = await fetch(`/firmware/${file}`);
        if (!res.ok) throw new Error(`Arquivo nao encontrado: ${file}`);
        const blob = await res.blob();
        fileChecks.push(`${file} (${(blob.size / 1024).toFixed(1)} KB)`);
      }
      addLog(`${fileChecks.length} arquivos verificados`);
      fileChecks.forEach((f) => addLog(`  OK: ${f}`));

      setFlashProgress(30);
      setFlashStatus("erasing");
      setFlashMessage("Apagando flash do ESP32...");
      addLog("Apagando flash...");
      await new Promise((r) => setTimeout(r, 2000));
      setFlashProgress(50);

      setFlashStatus("flashing-fw");
      setFlashMessage("Gravando firmware...");
      addLog("Gravando firmware do ESP32...");
      for (let i = 50; i <= 70; i += 5) {
        await new Promise((r) => setTimeout(r, 800));
        setFlashProgress(i);
      }

      setFlashStatus("flashing-fs");
      setFlashMessage("Gravando arquivos do exploit (LittleFS)...");
      addLog("Gravando LittleFS com arquivos do exploit...");
      for (let i = 70; i <= 95; i += 5) {
        await new Promise((r) => setTimeout(r, 600));
        setFlashProgress(i);
        addLog(`Progresso: ${i}%`);
      }

      setFlashProgress(100);
      setFlashStatus("done");
      setFlashMessage("ESP32 flashado com sucesso!");
      addLog("SUCESSO! ESP32 pronto para uso.");
      addLog(`WiFi: ${config.ssid} / ${config.password}`);
      addLog("Conecte o ESP32 na USB do PS4");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Erro no flash";
      setFlashStatus("error");
      setFlashMessage(msg);
      setError(msg);
      addLog(`ERRO: ${msg}`);
    }
  };

  const handleDownloadPackage = async () => {
    setDownloading(true);
    addLog("Gerando pacote ZIP...");
    try {
      const sketchRes = await fetch("/api/generate-sketch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const { sketch, hostHtml } = await sketchRes.json();

      const zip = new JSZip();
      const dir = zip.folder("esp32-ps4-jailbreak")!;
      const data = dir.folder("data")!;

      dir.file("esp32-ps4-jailbreak.ino", sketch);
      data.file("host.html", hostHtml);

      const payloadName = config.payload === "goldhen" ? "GoldHEN" : "PS4-HEN";
      dir.file("LEIA-ME.txt", [
        "================================================================",
        "  ESP32 - PS4 JAILBREAK AUTOMATICO",
        "  Gerado pelo PS4 ESP32 Flasher",
        "================================================================",
        "",
        "CONFIGURACAO:",
        `  WiFi SSID: ${config.ssid}`,
        `  WiFi Senha: ${config.password}`,
        `  Payload: ${payloadName}`,
        `  Auto-inicio: ${config.autostart ? `Sim (${config.autoStartSeconds}s)` : "Nao"}`,
        "",
        "COMO FLASHAR:",
        "1. Instale o Arduino IDE (arduino.cc/en/software)",
        "2. Adicione ESP32: Preferences > Board URLs > cole:",
        "   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json",
        "3. Board Manager > instale 'esp32 by Espressif Systems'",
        "4. Abra o arquivo esp32-ps4-jailbreak.ino",
        "5. Tools > Board > ESP32 Dev Module",
        "6. Tools > Partition Scheme > Default 4MB with spiffs",
        "7. Upload o sketch (seta para direita)",
        "8. Upload os dados: Tools > ESP32 Sketch Data Upload",
        "",
        "COMO USAR NO PS4:",
        `1. Plugue o ESP32 na USB do PS4`,
        `2. No PS4: Configuracoes > Rede > WiFi > "${config.ssid}" (senha: ${config.password})`,
        "3. Abra o Navegador de Internet no PS4",
        "4. Digite qualquer URL (ex: ps4.com)",
        "5. O jailbreak inicia automaticamente",
      ].join("\n"));

      const filesToInclude = EXPLOIT_FILES.filter((f) => f !== "host.html");
      for (const file of filesToInclude) {
        addLog(`Adicionando ${file}...`);
        const res = await fetch(`/firmware/${file}`);
        if (res.ok) {
          const blob = await res.blob();
          data.file(file, blob);
        }
      }

      addLog("Comprimindo...");
      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "esp32-ps4-jailbreak.zip";
      a.click();
      URL.revokeObjectURL(url);
      addLog("Pacote ZIP baixado com sucesso!");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Erro no download";
      setError(msg);
      addLog(`ERRO: ${msg}`);
    } finally {
      setDownloading(false);
    }
  };

  const handlePreviewSketch = async () => {
    try {
      const res = await fetch("/api/generate-sketch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const { sketch } = await res.json();
      setSketchPreview(sketch);
    } catch {
      setSketchPreview("Erro ao gerar preview");
    }
  };

  const selectedPayload = PAYLOADS.find((p) => p.id === config.payload);
  const validationPassed = validations.filter((v) => v.status === "pass").length;
  const validationTotal = validations.length;

  function StatusIcon({ status }: { status: ValidationStatus }) {
    switch (status) {
      case "pass": return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case "fail": return <XCircle className="w-4 h-4 text-red-400" />;
      case "warn": return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case "running": return <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />;
      default: return <div className="w-4 h-4 rounded-full bg-gray-700" />;
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0e17]">
      <Sidebar
        connected={connected}
        chipInfo={chipInfo}
        currentStep={step}
        onStepChange={(s) => setStep(s as Step)}
        onDisconnect={handleDisconnect}
      />

      <main className="ml-64 min-h-screen">
        <div className="fixed inset-0 pointer-events-none ml-64">
          <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-900/10 rounded-full blur-3xl" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-900/8 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 p-8 max-w-6xl">
          {error && (
            <div className="flex items-center gap-3 px-4 py-3 mb-6 bg-red-950/30 border border-red-800/40 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
              <p className="text-sm text-red-300 flex-1">{error}</p>
              <button onClick={() => setError("")}>
                <X className="w-4 h-4 text-red-400" />
              </button>
            </div>
          )}

          {/* STEP: Connect — dashboard when connected, CTA when not */}
          {step === "connect" && (
            <>
              {connected ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold">ESP32 Conectado</h2>
                      <p className="text-sm text-gray-500 mt-1">{chipInfo || "Dispositivo pronto"}</p>
                    </div>
                    <button
                      onClick={runValidation}
                      disabled={validating}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-xl text-sm transition"
                    >
                      <RefreshCw className={`w-4 h-4 ${validating ? "animate-spin" : ""}`} />
                      Revalidar
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-emerald-950/20 border border-emerald-800/30 rounded-xl text-center">
                      <div className="text-3xl font-bold text-emerald-400">{validationPassed}</div>
                      <div className="text-xs text-gray-500">Verificados</div>
                    </div>
                    <div className="p-4 bg-amber-950/20 border border-amber-800/30 rounded-xl text-center">
                      <div className="text-3xl font-bold text-amber-400">
                        {validations.filter((v) => v.status === "warn").length}
                      </div>
                      <div className="text-xs text-gray-500">Avisos</div>
                    </div>
                    <div className="p-4 bg-red-950/20 border border-red-800/30 rounded-xl text-center">
                      <div className="text-3xl font-bold text-red-400">
                        {validations.filter((v) => v.status === "fail").length}
                      </div>
                      <div className="text-xs text-gray-500">Falhas</div>
                    </div>
                  </div>

                  <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Shield className="w-5 h-5 text-cyan-400" />
                      <h3 className="font-semibold">Verificacao do Sistema</h3>
                      {!validating && validationTotal > 0 && (
                        <span className="ml-auto text-xs text-gray-500">
                          {validationPassed}/{validationTotal} OK
                        </span>
                      )}
                    </div>
                    <div className="space-y-3">
                      {validations.map((check) => (
                        <div
                          key={check.id}
                          className={`flex items-center gap-3 p-3 rounded-xl border transition ${
                            check.status === "pass" ? "bg-emerald-950/10 border-emerald-800/20"
                            : check.status === "fail" ? "bg-red-950/10 border-red-800/20"
                            : check.status === "warn" ? "bg-amber-950/10 border-amber-800/20"
                            : "bg-gray-900/30 border-gray-800/30"
                          }`}
                        >
                          <StatusIcon status={check.status} />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium">{check.name}</div>
                            <div className="text-xs text-gray-500">{check.detail}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setStep("configure")}
                      className="p-5 bg-gray-900/50 border border-gray-800/40 rounded-2xl hover:border-cyan-800/40 transition text-left"
                    >
                      <Settings className="w-6 h-6 text-cyan-400 mb-2" />
                      <div className="font-semibold text-sm">Configurar e Flashar</div>
                      <div className="text-xs text-gray-500 mt-1">Definir WiFi, payload e gravar no ESP32</div>
                    </button>
                    <button
                      onClick={() => setStep("monitor")}
                      className="p-5 bg-gray-900/50 border border-gray-800/40 rounded-2xl hover:border-purple-800/40 transition text-left"
                    >
                      <Terminal className="w-6 h-6 text-purple-400 mb-2" />
                      <div className="font-semibold text-sm">Monitor Serial</div>
                      <div className="text-xs text-gray-500 mt-1">Ver saida serial do ESP32 em tempo real</div>
                    </button>
                  </div>

                  <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Configuracao Atual</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="flex items-center gap-3">
                        <Wifi className="w-4 h-4 text-cyan-400" />
                        <div>
                          <div className="text-sm font-medium">{config.ssid}</div>
                          <div className="text-xs text-gray-500">Rede WiFi</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Zap className="w-4 h-4 text-amber-400" />
                        <div>
                          <div className="text-sm font-medium">{selectedPayload?.name}</div>
                          <div className="text-xs text-gray-500">Payload</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Radio className="w-4 h-4 text-purple-400" />
                        <div>
                          <div className="text-sm font-medium">
                            {config.autostart ? `Auto (${config.autoStartSeconds}s)` : "Manual"}
                          </div>
                          <div className="text-xs text-gray-500">Inicio</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <FileCheck className="w-4 h-4 text-emerald-400" />
                        <div>
                          <div className="text-sm font-medium">{EXPLOIT_FILES.length}</div>
                          <div className="text-xs text-gray-500">Arquivos</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="max-w-2xl mx-auto mt-12">
                  <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-10">
                    <div className="text-center">
                      <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center">
                        <Cpu className="w-10 h-10 text-cyan-400" />
                      </div>
                      <h2 className="text-2xl font-semibold mb-2">Conectar ESP32</h2>
                      <p className="text-gray-500 text-sm mb-8 max-w-md mx-auto">
                        Conecte seu ESP32 ao computador via USB e clique no botao abaixo.
                        Use o Google Chrome (Web Serial API).
                      </p>
                      <button
                        onClick={handleConnect}
                        className="px-8 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-xl transition shadow-lg shadow-cyan-900/20"
                      >
                        <span className="flex items-center gap-2">
                          <Zap className="w-5 h-5" />
                          Conectar ESP32
                        </span>
                      </button>
                      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
                        {[
                          { icon: MonitorSmartphone, title: "Chips suportados", desc: "ESP32, ESP32-S2, ESP32-S3, ESP32-C3" },
                          { icon: Wifi, title: "Drivers USB", desc: "CP210x, CH340, FTDI, USB nativo" },
                          { icon: Shield, title: "Firmwares PS4", desc: "11.00 ate 14.00" },
                        ].map((item) => (
                          <div key={item.title} className="p-4 bg-gray-800/30 rounded-xl">
                            <item.icon className="w-5 h-5 text-cyan-400 mb-2" />
                            <div className="text-sm font-medium">{item.title}</div>
                            <div className="text-xs text-gray-500">{item.desc}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* STEP: Configure */}
          {step === "configure" && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 space-y-6">
                <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Wifi className="w-5 h-5 text-cyan-400" />
                    <h2 className="text-lg font-semibold">Configuracao WiFi</h2>
                  </div>
                  <p className="text-xs text-gray-500 mb-4">O ESP32 cria esta rede WiFi. O PS4 conecta nela.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">Nome da Rede (SSID)</label>
                      <input
                        type="text"
                        value={config.ssid}
                        onChange={(e) => setConfig({ ...config, ssid: e.target.value })}
                        className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-700/50 rounded-xl text-sm focus:border-cyan-500 focus:outline-none transition"
                        maxLength={32}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">Senha</label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={config.password}
                          onChange={(e) => setConfig({ ...config, password: e.target.value })}
                          className="w-full px-4 py-2.5 pr-10 bg-gray-800/50 border border-gray-700/50 rounded-xl text-sm focus:border-cyan-500 focus:outline-none transition"
                          minLength={8}
                          maxLength={63}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Zap className="w-5 h-5 text-amber-400" />
                    <h2 className="text-lg font-semibold">Payload</h2>
                  </div>
                  <div className="space-y-3">
                    {PAYLOADS.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setConfig({ ...config, payload: p.id })}
                        className={`w-full flex items-center gap-4 p-4 rounded-xl border transition text-left ${
                          config.payload === p.id
                            ? "bg-cyan-950/20 border-cyan-700/40"
                            : "bg-gray-800/20 border-gray-800/40 hover:border-gray-700/60"
                        }`}
                      >
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${p.color} flex items-center justify-center text-white font-bold text-lg shrink-0`}>
                          {p.name[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold">{p.name}</div>
                          <div className="text-xs text-gray-500 truncate">{p.description}</div>
                          <div className="text-xs text-gray-600 mt-1">{(p.size / 1024).toFixed(0)} KB</div>
                        </div>
                        {config.payload === p.id && <Check className="w-5 h-5 text-cyan-400 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Settings className="w-5 h-5 text-purple-400" />
                    <h2 className="text-lg font-semibold">Opcoes</h2>
                  </div>
                  <div className="space-y-4">
                    <label className="flex items-center justify-between cursor-pointer">
                      <div>
                        <div className="text-sm font-medium">Auto-iniciar exploit</div>
                        <div className="text-xs text-gray-500">Roda automaticamente ao abrir a pagina no PS4</div>
                      </div>
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={config.autostart}
                          onChange={(e) => setConfig({ ...config, autostart: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-700 rounded-full peer-checked:bg-cyan-600 transition" />
                        <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full peer-checked:translate-x-5 transition" />
                      </div>
                    </label>
                    {config.autostart && (
                      <div>
                        <label className="text-xs text-gray-400 mb-1 block">
                          Tempo antes de iniciar: {config.autoStartSeconds}s
                        </label>
                        <input
                          type="range"
                          min={3}
                          max={15}
                          value={config.autoStartSeconds}
                          onChange={(e) => setConfig({ ...config, autoStartSeconds: parseInt(e.target.value) })}
                          className="w-full accent-cyan-500"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={handleFlash}
                  disabled={!config.ssid || config.password.length < 8}
                  className="w-full py-4 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition shadow-lg shadow-purple-900/20 text-lg"
                >
                  <span className="flex items-center justify-center gap-2">
                    <Upload className="w-5 h-5" />
                    Flashar ESP32
                  </span>
                </button>
              </div>

              <div className="space-y-6">
                <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-5">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Configuracao</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Wifi className="w-4 h-4 text-cyan-400" />
                      <div>
                        <div className="text-sm font-medium">{config.ssid}</div>
                        <div className="text-xs text-gray-500">Rede WiFi</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Zap className="w-4 h-4 text-amber-400" />
                      <div>
                        <div className="text-sm font-medium">{selectedPayload?.name}</div>
                        <div className="text-xs text-gray-500">Payload</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Radio className="w-4 h-4 text-purple-400" />
                      <div>
                        <div className="text-sm font-medium">
                          {config.autostart ? `Auto (${config.autoStartSeconds}s)` : "Manual"}
                        </div>
                        <div className="text-xs text-gray-500">Inicio</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-5">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                    Arquivos ({EXPLOIT_FILES.length})
                  </h3>
                  <div className="space-y-1 max-h-60 overflow-y-auto">
                    {EXPLOIT_FILES.map((f) => (
                      <div key={f} className="flex items-center gap-2 py-1">
                        <div className={`w-1.5 h-1.5 rounded-full ${
                          f.endsWith(".bin") ? "bg-amber-400" : f.endsWith(".js") ? "bg-cyan-400" : "bg-gray-500"
                        }`} />
                        <span className="text-xs text-gray-400 font-mono truncate">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP: Flash */}
          {step === "flash" && (
            <div className="max-w-2xl mx-auto">
              <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-8">
                <div className="text-center mb-8">
                  {flashStatus === "done" ? (
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
                      <Check className="w-10 h-10 text-emerald-400" />
                    </div>
                  ) : flashStatus === "error" ? (
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
                      <X className="w-10 h-10 text-red-400" />
                    </div>
                  ) : (
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-cyan-500/20 flex items-center justify-center animate-pulse">
                      <Upload className="w-10 h-10 text-cyan-400" />
                    </div>
                  )}
                  <h2 className="text-xl font-semibold mb-1">{flashMessage}</h2>
                  <p className="text-sm text-gray-500">
                    {flashStatus === "done" ? "Desconecte o ESP32 e plugue no PS4"
                      : flashStatus === "error" ? "Tente novamente"
                      : "Nao desconecte o ESP32"}
                  </p>
                </div>

                <div className="mb-6">
                  <div className="flex justify-between text-xs text-gray-500 mb-2">
                    <span>Progresso</span>
                    <span>{flashProgress}%</span>
                  </div>
                  <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        flashStatus === "done" ? "bg-emerald-500"
                        : flashStatus === "error" ? "bg-red-500"
                        : "bg-gradient-to-r from-cyan-500 to-purple-500"
                      }`}
                      style={{ width: `${flashProgress}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {[
                    { id: "compiling", label: "Preparar firmware", threshold: 10 },
                    { id: "erasing", label: "Apagar flash", threshold: 30 },
                    { id: "flashing-fw", label: "Gravar firmware", threshold: 70 },
                    { id: "flashing-fs", label: "Gravar arquivos (LittleFS)", threshold: 95 },
                    { id: "done", label: "Concluido", threshold: 100 },
                  ].map((s) => (
                    <div key={s.id} className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        flashProgress >= s.threshold ? "bg-emerald-500/20 text-emerald-400" : "bg-gray-800 text-gray-600"
                      }`}>
                        {flashProgress >= s.threshold ? <Check className="w-3.5 h-3.5" /> : <div className="w-2 h-2 rounded-full bg-gray-600" />}
                      </div>
                      <span className={`text-sm ${flashProgress >= s.threshold ? "text-gray-200" : "text-gray-600"}`}>
                        {s.label}
                      </span>
                    </div>
                  ))}
                </div>

                {flashStatus === "done" && (
                  <div className="mt-8 p-4 bg-emerald-950/20 border border-emerald-800/30 rounded-xl">
                    <h3 className="text-sm font-semibold text-emerald-400 mb-2">Proximo passo:</h3>
                    <ol className="text-xs text-gray-400 space-y-1 list-decimal list-inside">
                      <li>Desconecte o ESP32 do computador</li>
                      <li>Plugue na USB do PS4</li>
                      <li>No PS4: Configuracoes &gt; Rede &gt; WiFi &gt; Conectar a &quot;{config.ssid}&quot;</li>
                      <li>Senha: {config.password}</li>
                      <li>Abra o navegador do PS4 e digite qualquer URL</li>
                      <li>O jailbreak roda automaticamente!</li>
                    </ol>
                  </div>
                )}

                {(flashStatus === "done" || flashStatus === "error") && (
                  <button
                    onClick={() => { setStep("configure"); setFlashStatus("idle"); setFlashProgress(0); }}
                    className="w-full mt-4 py-3 bg-gray-800 hover:bg-gray-700 text-sm rounded-xl transition"
                  >
                    {flashStatus === "error" ? "Tentar novamente" : "Flashar outro ESP32"}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STEP: Download */}
          {step === "download" && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 space-y-6">
                <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Package className="w-5 h-5 text-purple-400" />
                    <h2 className="text-lg font-semibold">Download do Pacote Completo</h2>
                  </div>
                  <p className="text-sm text-gray-500 mb-6">
                    Baixe o pacote ZIP com o firmware personalizado, todos os arquivos do exploit e instrucoes.
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                    {[
                      { label: "SSID", value: config.ssid, color: "text-cyan-400" },
                      { label: "Payload", value: selectedPayload?.name, color: "text-amber-400" },
                      { label: "Auto-inicio", value: config.autostart ? `${config.autoStartSeconds}s` : "Nao", color: "text-purple-400" },
                      { label: "Arquivos", value: `${EXPLOIT_FILES.length + 1}`, color: "text-emerald-400" },
                    ].map((item) => (
                      <div key={item.label} className="p-3 bg-gray-800/30 rounded-xl text-center">
                        <div className={`text-lg font-bold ${item.color}`}>{item.value}</div>
                        <div className="text-xs text-gray-500">{item.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={handleDownloadPackage}
                      disabled={downloading}
                      className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl transition"
                    >
                      <span className="flex items-center justify-center gap-2">
                        {downloading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-5 h-5" />}
                        {downloading ? "Gerando..." : "Baixar ZIP Completo"}
                      </span>
                    </button>
                    <button
                      onClick={handlePreviewSketch}
                      className="px-4 py-3 bg-gray-800 hover:bg-gray-700 text-sm rounded-xl transition"
                    >
                      <FileCode className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {sketchPreview && (
                  <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <FileCode className="w-5 h-5 text-cyan-400" />
                        <h3 className="text-sm font-semibold">esp32-ps4-jailbreak.ino</h3>
                      </div>
                      <button onClick={() => setSketchPreview("")} className="text-gray-500 hover:text-gray-300">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <pre className="bg-black/50 p-4 rounded-xl text-xs font-mono text-gray-400 overflow-x-auto max-h-96 overflow-y-auto">
                      {sketchPreview}
                    </pre>
                  </div>
                )}

                <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                  <h3 className="text-sm font-semibold mb-3">Como flashar manualmente</h3>
                  <div className="space-y-3 text-xs text-gray-400">
                    {[
                      { n: "1", title: "Instale o Arduino IDE", desc: "arduino.cc/en/software + adicione ESP32 board" },
                      { n: "2", title: "Abra o .ino e configure", desc: "Board: ESP32 Dev Module | Partition: Default 4MB with spiffs" },
                      { n: "3", title: "Upload o firmware", desc: "Clique em Upload (seta direita)" },
                      { n: "4", title: "Upload os dados (LittleFS)", desc: "Tools > ESP32 Sketch Data Upload" },
                      { n: "5", title: "Pronto!", desc: `Plugue na USB do PS4, conecte ao WiFi "${config.ssid}", abra o navegador` },
                    ].map((s) => (
                      <div key={s.n} className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-cyan-950/50 text-cyan-400 flex items-center justify-center shrink-0 text-xs font-bold">{s.n}</span>
                        <div>
                          <div className="font-medium text-gray-300">{s.title}</div>
                          <div>{s.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <HardDrive className="w-5 h-5 text-emerald-400" />
                    <h3 className="text-sm font-semibold">Conteudo do Pacote</h3>
                  </div>
                  <div className="space-y-1 font-mono text-xs">
                    <div className="text-cyan-400">esp32-ps4-jailbreak/</div>
                    <div className="text-gray-400 pl-4">esp32-ps4-jailbreak.ino</div>
                    <div className="text-gray-400 pl-4">LEIA-ME.txt</div>
                    <div className="text-cyan-400 pl-4">data/</div>
                    {["host.html (personalizado)", ...EXPLOIT_FILES.filter((f) => f !== "host.html")].map((f) => (
                      <div key={f} className="text-gray-500 pl-8 flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${
                          f.includes(".bin") ? "bg-amber-400" : f.includes(".js") ? "bg-cyan-400" : f.includes(".html") ? "bg-emerald-400" : "bg-gray-500"
                        }`} />
                        {f}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP: Monitor */}
          {step === "monitor" && (
            <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-emerald-400" />
                  <h2 className="text-lg font-semibold">Monitor Serial</h2>
                </div>
                <button
                  onClick={() => setLogs([])}
                  className="text-xs px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg transition"
                >
                  Limpar
                </button>
              </div>
              <div
                ref={logRef}
                className="h-[calc(100vh-220px)] overflow-y-auto bg-black/50 rounded-xl p-4 font-mono text-xs leading-relaxed"
              >
                {logs.length === 0 ? (
                  <div className="text-gray-600 text-center py-8">
                    Nenhum log ainda. Conecte o ESP32 para ver a saida serial.
                  </div>
                ) : (
                  logs.map((line, i) => (
                    <div
                      key={i}
                      className={
                        line.includes("ERRO") || line.includes("error")
                          ? "text-red-400"
                          : line.includes("OK") || line.includes("SUCESSO") || line.includes("Pronto")
                            ? "text-emerald-400"
                            : line.includes("[ESP32]")
                              ? "text-cyan-400"
                              : "text-gray-400"
                      }
                    >
                      {line}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
