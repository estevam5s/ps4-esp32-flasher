"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Cpu, BookOpen, Shield, Activity, Zap, Wifi, WifiOff,
  ChevronRight, Settings, Upload, Download, Terminal
} from "lucide-react";

interface SidebarProps {
  connected?: boolean;
  chipInfo?: string;
  currentStep?: string;
  onStepChange?: (step: string) => void;
  onDisconnect?: () => void;
}

const NAV_ITEMS = [
  { href: "/", label: "Flasher", icon: Zap, description: "Preparar ESP32" },
  { href: "/manual", label: "Manual", icon: BookOpen, description: "Guia passo a passo" },
  { href: "/firmware", label: "Firmwares", icon: Shield, description: "Compatibilidade" },
  { href: "/diagnostico", label: "Diagnostico", icon: Activity, description: "Verificar sistema" },
];

const FLASHER_STEPS = [
  { id: "connect", icon: Cpu, label: "Conectar" },
  { id: "configure", icon: Settings, label: "Configurar" },
  { id: "flash", icon: Upload, label: "Flashar" },
  { id: "download", icon: Download, label: "Download" },
  { id: "monitor", icon: Terminal, label: "Monitor" },
];

export default function Sidebar({ connected, chipInfo, currentStep, onStepChange, onDisconnect }: SidebarProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-[#070a10] border-r border-gray-800/50 flex flex-col z-50">
      {/* Branding */}
      <div className="p-5 border-b border-gray-800/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-sm">PS4 ESP32</h1>
            <p className="text-[10px] text-gray-500">Jailbreak Tool</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        <div className="text-[10px] font-semibold text-gray-600 uppercase tracking-wider px-3 mb-2">
          Paginas
        </div>
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition group ${
                active
                  ? "bg-cyan-950/40 text-cyan-400 border border-cyan-800/30"
                  : "text-gray-400 hover:bg-gray-800/30 hover:text-gray-200 border border-transparent"
              }`}
            >
              <item.icon className={`w-4 h-4 ${active ? "text-cyan-400" : "text-gray-600 group-hover:text-gray-400"}`} />
              <div className="flex-1 min-w-0">
                <div className="font-medium">{item.label}</div>
                <div className="text-[10px] text-gray-600">{item.description}</div>
              </div>
              {active && <ChevronRight className="w-3 h-3 text-cyan-600" />}
            </Link>
          );
        })}

        {/* Flasher Steps */}
        {isHome && (
          <>
            <div className="text-[10px] font-semibold text-gray-600 uppercase tracking-wider px-3 mt-6 mb-2">
              Etapas do Flash
            </div>
            {FLASHER_STEPS.map((s, i) => {
              const active = currentStep === s.id;
              const canAccess = connected || s.id === "connect" || s.id === "download" || s.id === "configure";
              return (
                <button
                  key={s.id}
                  onClick={() => canAccess && onStepChange?.(s.id)}
                  disabled={!canAccess}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition ${
                    active
                      ? "bg-purple-950/30 text-purple-300 border border-purple-800/30"
                      : canAccess
                        ? "text-gray-500 hover:bg-gray-800/30 hover:text-gray-300 border border-transparent"
                        : "text-gray-700 cursor-not-allowed border border-transparent"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold ${
                    active ? "bg-purple-500/20 text-purple-400" : "bg-gray-800/50 text-gray-600"
                  }`}>
                    {i + 1}
                  </div>
                  <s.icon className="w-3.5 h-3.5 shrink-0" />
                  {s.label}
                </button>
              );
            })}
          </>
        )}
      </nav>

      {/* Connection Status */}
      <div className="p-4 border-t border-gray-800/40">
        <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs ${
          connected
            ? "bg-emerald-950/20 border border-emerald-800/20"
            : "bg-gray-900/50 border border-gray-800/30"
        }`}>
          {connected ? (
            <>
              <div className="relative">
                <Wifi className="w-4 h-4 text-emerald-400" />
                <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-emerald-400 font-medium">Conectado</div>
                <div className="text-[10px] text-gray-500 truncate">{chipInfo || "ESP32"}</div>
              </div>
              {onDisconnect && (
                <button
                  onClick={onDisconnect}
                  className="text-[10px] text-gray-500 hover:text-red-400 transition"
                >
                  Desconectar
                </button>
              )}
            </>
          ) : (
            <>
              <WifiOff className="w-4 h-4 text-gray-600" />
              <div className="flex-1">
                <div className="text-gray-500 font-medium">Desconectado</div>
                <div className="text-[10px] text-gray-600">Conecte via USB</div>
              </div>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
