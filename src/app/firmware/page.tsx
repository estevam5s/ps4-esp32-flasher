"use client";

import { useState } from "react";
import {
  Shield, Wifi, Cpu, Disc, Cable, Search,
  XCircle, AlertTriangle, Star, Info, ChevronDown, ChevronUp,
  Globe, Zap
} from "lucide-react";
import Sidebar from "@/components/sidebar";
import {
  FIRMWARE_DATABASE, getMethodLabel, getMethodColor,
  getStatusLabel, getStatusColor, type FirmwareEntry, type JailbreakMethod
} from "@/lib/firmware-db";

function MethodIcon({ method }: { method: JailbreakMethod }) {
  switch (method) {
    case "browser": return <Globe className="w-3.5 h-3.5" />;
    case "pppwn": return <Cable className="w-3.5 h-3.5" />;
    case "bdjb": return <Disc className="w-3.5 h-3.5" />;
    case "usb": return <Cpu className="w-3.5 h-3.5" />;
  }
}

function FirmwareCard({ entry }: { entry: FirmwareEntry }) {
  const [expanded, setExpanded] = useState(false);
  const espSupported = entry.exploits.some((e) => e.espCompatible);

  return (
    <div className={`border rounded-2xl overflow-hidden transition ${
      !entry.exploitable
        ? "border-red-900/30 bg-red-950/10"
        : entry.recommended
          ? "border-cyan-800/40 bg-cyan-950/10"
          : "border-gray-800/40 bg-gray-900/30"
    }`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-4 p-4 text-left hover:bg-gray-800/20 transition"
      >
        {/* Status indicator */}
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
          !entry.exploitable
            ? "bg-red-500/20"
            : espSupported
              ? "bg-cyan-500/20"
              : "bg-amber-500/20"
        }`}>
          {!entry.exploitable ? (
            <XCircle className="w-5 h-5 text-red-400" />
          ) : espSupported ? (
            <Wifi className="w-5 h-5 text-cyan-400" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-400" />
          )}
        </div>

        {/* Version info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg">{entry.version}</span>
            {entry.recommended && (
              <span className="flex items-center gap-1 text-xs px-2 py-0.5 bg-cyan-950/40 text-cyan-400 rounded-full border border-cyan-800/30">
                <Star className="w-3 h-3" /> Recomendado
              </span>
            )}
            {entry.goldhen && (
              <span className="text-xs px-2 py-0.5 bg-amber-950/30 text-amber-400 rounded-full">
                GoldHEN
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {entry.methods.map((m) => (
              <span key={m} className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${getMethodColor(m)}`}>
                <MethodIcon method={m} />
                {getMethodLabel(m)}
              </span>
            ))}
            {!entry.exploitable && (
              <span className="text-xs text-red-400">Sem exploit disponivel</span>
            )}
          </div>
        </div>

        {/* ESP32 badge */}
        <div className="shrink-0 flex items-center gap-2">
          {espSupported && (
            <span className="text-xs px-2 py-1 bg-emerald-950/30 text-emerald-400 rounded-lg border border-emerald-800/30">
              ESP32
            </span>
          )}
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
        </div>
      </button>

      {/* Expanded details */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-800/30">
          {entry.notes && (
            <div className="flex gap-2 mt-3 p-3 bg-blue-950/15 border border-blue-800/20 rounded-xl">
              <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <p className="text-xs text-blue-300">{entry.notes}</p>
            </div>
          )}

          {entry.exploits.length > 0 && (
            <div className="mt-3 space-y-2">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Exploits disponiveis</h4>
              {entry.exploits.map((exploit, i) => (
                <div key={i} className="p-3 bg-gray-800/20 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold">{exploit.name}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(exploit.status)}`}>
                        {getStatusLabel(exploit.status)}
                      </span>
                      {exploit.espCompatible && (
                        <span className="text-xs px-2 py-0.5 bg-cyan-950/30 text-cyan-400 rounded-full">
                          ESP32
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">{exploit.description}</p>
                  <p className="text-xs text-gray-600 mt-1">Por: {exploit.author}</p>
                </div>
              ))}
            </div>
          )}

          {entry.goldhen && (
            <div className="mt-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-gray-400">
                GoldHEN {entry.goldhenVersion || "suportado"}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function FirmwarePage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "esp32" | "stable" | "recommended">("all");

  const filtered = FIRMWARE_DATABASE.filter((f) => {
    if (search && !f.version.includes(search)) return false;
    switch (filter) {
      case "esp32": return f.exploits.some((e) => e.espCompatible);
      case "stable": return f.exploits.some((e) => e.status === "stable");
      case "recommended": return f.recommended;
      default: return true;
    }
  });

  const stats = {
    total: FIRMWARE_DATABASE.filter((f) => f.exploitable).length,
    esp32: FIRMWARE_DATABASE.filter((f) => f.exploits.some((e) => e.espCompatible)).length,
    goldhen: FIRMWARE_DATABASE.filter((f) => f.goldhen).length,
    methods: 3,
  };

  return (
    <div className="min-h-screen bg-[#0a0e17]">
      <Sidebar />
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-900/8 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 pl-64 max-w-none px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-6 h-6 text-cyan-400" />
          <div>
            <h1 className="text-2xl font-bold">Compatibilidade de Firmware</h1>
            <p className="text-sm text-gray-500">Todos os firmwares do PS4 e seus exploits disponiveis</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Firmwares exploitaveis", value: stats.total, color: "text-emerald-400" },
            { label: "Compativeis com ESP32", value: stats.esp32, color: "text-cyan-400" },
            { label: "Com GoldHEN", value: stats.goldhen, color: "text-amber-400" },
            { label: "Metodos de exploit", value: stats.methods, color: "text-purple-400" },
          ].map((s) => (
            <div key={s.label} className="p-4 bg-gray-900/50 border border-gray-800/40 rounded-xl text-center">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Method Legend */}
        <div className="bg-gray-900/50 border border-gray-800/40 rounded-xl p-4 mb-6">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Metodos de jailbreak</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-950/30 flex items-center justify-center shrink-0">
                <Globe className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <div className="text-sm font-medium text-cyan-400">Navegador (ESP32)</div>
                <div className="text-xs text-gray-500">Exploit via browser do PS4. ESP32 serve a pagina. Precisa abrir o navegador manualmente.</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-950/30 flex items-center justify-center shrink-0">
                <Cable className="w-4 h-4 text-purple-400" />
              </div>
              <div>
                <div className="text-sm font-medium text-purple-400">PPPwn (Ethernet)</div>
                <div className="text-xs text-gray-500">Exploit via cabo de rede. Precisa de PC/Raspberry Pi. Automatico via PPPoE.</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-950/30 flex items-center justify-center shrink-0">
                <Disc className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <div className="text-sm font-medium text-amber-400">BD-JB (Blu-ray)</div>
                <div className="text-xs text-gray-500">Exploit via disco Blu-ray gravado. Automatico ao abrir o app de disco. Precisa de gravador.</div>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Buscar firmware (ex: 9.00, 11.00)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-900/50 border border-gray-800/40 rounded-xl text-sm focus:border-cyan-500 focus:outline-none transition"
            />
          </div>
          <div className="flex gap-2">
            {[
              { id: "all" as const, label: "Todos" },
              { id: "esp32" as const, label: "ESP32" },
              { id: "recommended" as const, label: "Recomendados" },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
                  filter === f.id
                    ? "bg-cyan-950/40 text-cyan-400 border border-cyan-800/30"
                    : "bg-gray-900/50 text-gray-400 border border-gray-800/40 hover:bg-gray-800/50"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Firmware List */}
        <div className="space-y-3">
          {filtered.map((entry) => (
            <FirmwareCard key={entry.version} entry={entry} />
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>Nenhum firmware encontrado</p>
            </div>
          )}
        </div>

        {/* Footer note */}
        <div className="mt-8 p-4 bg-gray-900/30 border border-gray-800/30 rounded-xl">
          <p className="text-xs text-gray-500 text-center">
            Dados baseados em informacoes publicas de consolemods.org, psdevwiki.com e repositorios do GitHub.
            A compatibilidade pode mudar com novas versoes do GoldHEN e novos exploits.
          </p>
        </div>
      </div>
    </div>
  );
}
