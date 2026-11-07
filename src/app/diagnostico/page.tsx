"use client";

import { useState } from "react";
import {
  Activity, Wifi, Server, FileCheck, CheckCircle2,
  XCircle, Loader2, AlertTriangle, Globe, HardDrive, Cpu, Zap
} from "lucide-react";
import Sidebar from "@/components/sidebar";
import { EXPLOIT_FILES } from "@/lib/payloads";

type TestStatus = "idle" | "running" | "pass" | "fail" | "warn";

interface TestResult {
  name: string;
  status: TestStatus;
  detail: string;
  icon: React.ElementType;
}

function StatusIcon({ status }: { status: TestStatus }) {
  switch (status) {
    case "pass": return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
    case "fail": return <XCircle className="w-5 h-5 text-red-400" />;
    case "warn": return <AlertTriangle className="w-5 h-5 text-amber-400" />;
    case "running": return <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />;
    default: return <div className="w-5 h-5 rounded-full bg-gray-700" />;
  }
}

export default function DiagnosticoPage() {
  const [tests, setTests] = useState<TestResult[]>([]);
  const [running, setRunning] = useState(false);
  const [espIp, setEspIp] = useState("10.1.1.1");

  const updateTest = (name: string, status: TestStatus, detail: string) => {
    setTests((prev) => {
      const idx = prev.findIndex((t) => t.name === name);
      if (idx === -1) return prev;
      const updated = [...prev];
      updated[idx] = { ...updated[idx], status, detail };
      return updated;
    });
  };

  const runDiagnostics = async () => {
    setRunning(true);

    const initialTests: TestResult[] = [
      { name: "Web Serial API", status: "idle", detail: "Verificando suporte do navegador...", icon: Cpu },
      { name: "Arquivos do exploit", status: "idle", detail: "Verificando arquivos locais...", icon: FileCheck },
      { name: "Tamanho dos payloads", status: "idle", detail: "Verificando integridade...", icon: HardDrive },
      { name: "Conectividade ESP32", status: "idle", detail: "Tentando conectar...", icon: Wifi },
      { name: "Servidor HTTP", status: "idle", detail: "Verificando resposta HTTP...", icon: Server },
      { name: "DNS Captive", status: "idle", detail: "Verificando redirecionamento DNS...", icon: Globe },
      { name: "Host page", status: "idle", detail: "Verificando pagina do exploit...", icon: Zap },
    ];
    setTests(initialTests);
    await new Promise((r) => setTimeout(r, 300));

    // Test 1: Web Serial API
    updateTest("Web Serial API", "running", "Verificando...");
    await new Promise((r) => setTimeout(r, 500));
    if ("serial" in navigator) {
      updateTest("Web Serial API", "pass", "Web Serial API disponivel no navegador");
    } else {
      updateTest("Web Serial API", "fail", "Web Serial API nao disponivel. Use o Google Chrome.");
    }

    // Test 2: Exploit files
    updateTest("Arquivos do exploit", "running", "Verificando arquivos...");
    let filesPassed = 0;
    let filesFailed: string[] = [];
    for (const file of EXPLOIT_FILES) {
      try {
        const res = await fetch(`/firmware/${file}`, { method: "HEAD" });
        if (res.ok) {
          filesPassed++;
        } else {
          filesFailed.push(file);
        }
      } catch {
        filesFailed.push(file);
      }
    }
    if (filesFailed.length === 0) {
      updateTest("Arquivos do exploit", "pass", `${filesPassed}/${EXPLOIT_FILES.length} arquivos OK`);
    } else {
      updateTest("Arquivos do exploit", "fail", `Faltando: ${filesFailed.join(", ")}`);
    }

    // Test 3: Payload sizes
    updateTest("Tamanho dos payloads", "running", "Verificando tamanhos...");
    await new Promise((r) => setTimeout(r, 300));
    try {
      const goldenRes = await fetch("/firmware/goldhen.bin");
      const henRes = await fetch("/firmware/hen.bin");
      const goldenSize = (await goldenRes.blob()).size;
      const henSize = (await henRes.blob()).size;

      const issues: string[] = [];
      if (goldenSize < 100000) issues.push(`goldhen.bin muito pequeno (${goldenSize} bytes)`);
      if (henSize < 100000) issues.push(`hen.bin muito pequeno (${henSize} bytes)`);

      if (issues.length === 0) {
        updateTest("Tamanho dos payloads", "pass",
          `goldhen.bin: ${(goldenSize / 1024).toFixed(0)} KB, hen.bin: ${(henSize / 1024).toFixed(0)} KB`);
      } else {
        updateTest("Tamanho dos payloads", "warn", issues.join("; "));
      }
    } catch {
      updateTest("Tamanho dos payloads", "fail", "Nao foi possivel verificar payloads");
    }

    // Test 4: ESP32 connectivity
    updateTest("Conectividade ESP32", "running", `Tentando conectar em ${espIp}...`);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(`http://${espIp}/`, {
        signal: controller.signal,
        mode: "no-cors",
      });
      clearTimeout(timeoutId);
      updateTest("Conectividade ESP32", "pass", `ESP32 respondeu em ${espIp}`);
    } catch {
      updateTest("Conectividade ESP32", "warn",
        `ESP32 nao respondeu em ${espIp}. Conecte seu computador ao WiFi "PS4-JB" primeiro.`);
    }

    // Test 5: HTTP Server
    updateTest("Servidor HTTP", "running", "Verificando servidor...");
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      await fetch(`http://${espIp}/host.html`, {
        signal: controller.signal,
        mode: "no-cors",
      });
      clearTimeout(timeoutId);
      updateTest("Servidor HTTP", "pass", "Servidor HTTP respondendo");
    } catch {
      updateTest("Servidor HTTP", "warn", "Nao foi possivel verificar. Conecte ao WiFi do ESP32.");
    }

    // Test 6: DNS
    updateTest("DNS Captive", "running", "Verificando DNS...");
    await new Promise((r) => setTimeout(r, 500));
    updateTest("DNS Captive", "warn",
      "DNS captive so pode ser testado conectado ao WiFi do ESP32. Teste manualmente digitando qualquer URL no navegador do PS4.");

    // Test 7: Host page
    updateTest("Host page", "running", "Verificando pagina...");
    try {
      const res = await fetch("/firmware/host.html");
      const text = await res.text();
      const hasJbLink = text.includes("jb.html");
      const hasAutostart = text.includes("countdown") || text.includes("auto");
      if (hasJbLink && hasAutostart) {
        updateTest("Host page", "pass", "Pagina do exploit com auto-inicio configurada");
      } else if (hasJbLink) {
        updateTest("Host page", "warn", "Pagina do exploit OK, mas auto-inicio nao detectado");
      } else {
        updateTest("Host page", "fail", "Pagina do exploit sem link para jb.html");
      }
    } catch {
      updateTest("Host page", "fail", "Nao foi possivel ler host.html");
    }

    setRunning(false);
  };

  const passed = tests.filter((t) => t.status === "pass").length;
  const failed = tests.filter((t) => t.status === "fail").length;
  const warned = tests.filter((t) => t.status === "warn").length;

  return (
    <div className="min-h-screen bg-[#0a0e17]">
      <Sidebar />
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-emerald-900/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 pl-64 max-w-none px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Activity className="w-6 h-6 text-emerald-400" />
          <div>
            <h1 className="text-2xl font-bold">Diagnostico</h1>
            <p className="text-sm text-gray-500">Verifique se tudo esta funcionando corretamente</p>
          </div>
        </div>

        {/* ESP32 IP Config */}
        <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="text-xs text-gray-400 mb-1 block">IP do ESP32</label>
              <input
                type="text"
                value={espIp}
                onChange={(e) => setEspIp(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-700/50 rounded-xl text-sm focus:border-cyan-500 focus:outline-none transition font-mono"
              />
            </div>
            <button
              onClick={runDiagnostics}
              disabled={running}
              className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 disabled:opacity-50 text-white font-semibold rounded-xl transition mt-5"
            >
              {running ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Testando...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Executar testes
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Results Summary */}
        {tests.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="p-4 bg-emerald-950/20 border border-emerald-800/30 rounded-xl text-center">
              <div className="text-2xl font-bold text-emerald-400">{passed}</div>
              <div className="text-xs text-gray-500">Passou</div>
            </div>
            <div className="p-4 bg-amber-950/20 border border-amber-800/30 rounded-xl text-center">
              <div className="text-2xl font-bold text-amber-400">{warned}</div>
              <div className="text-xs text-gray-500">Aviso</div>
            </div>
            <div className="p-4 bg-red-950/20 border border-red-800/30 rounded-xl text-center">
              <div className="text-2xl font-bold text-red-400">{failed}</div>
              <div className="text-xs text-gray-500">Falhou</div>
            </div>
          </div>
        )}

        {/* Test Results */}
        {tests.length > 0 ? (
          <div className="space-y-3">
            {tests.map((test) => (
              <div
                key={test.name}
                className={`flex items-start gap-4 p-4 rounded-2xl border transition ${
                  test.status === "pass"
                    ? "bg-emerald-950/10 border-emerald-800/20"
                    : test.status === "fail"
                      ? "bg-red-950/10 border-red-800/20"
                      : test.status === "warn"
                        ? "bg-amber-950/10 border-amber-800/20"
                        : "bg-gray-900/30 border-gray-800/30"
                }`}
              >
                <StatusIcon status={test.status} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{test.name}</div>
                  <p className="text-xs text-gray-500 mt-0.5">{test.detail}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-600">
            <Activity className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Clique em &quot;Executar testes&quot; para diagnosticar</p>
            <p className="text-xs text-gray-700 mt-1">
              Para testar conectividade com o ESP32, conecte seu computador ao WiFi &quot;PS4-JB&quot; primeiro
            </p>
          </div>
        )}

        {/* Tips */}
        <div className="mt-8 bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
          <h3 className="text-sm font-semibold mb-4">Dicas de diagnostico</h3>
          <div className="space-y-3 text-xs text-gray-500">
            <div className="flex gap-2">
              <Wifi className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <p>Para testar o ESP32 pelo computador, conecte ao WiFi &quot;PS4-JB&quot; (senha: 12345678) e acesse http://10.1.1.1 no navegador.</p>
            </div>
            <div className="flex gap-2">
              <Cpu className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
              <p>Conecte o ESP32 via USB para usar o Monitor Serial e ver os logs de boot (17 arquivos, IP, DNS).</p>
            </div>
            <div className="flex gap-2">
              <Globe className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p>No PS4, abra o Navegador de Internet (nao o Guia do Usuario) e digite qualquer URL para testar o redirecionamento.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
