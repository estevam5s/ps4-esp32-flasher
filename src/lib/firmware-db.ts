export type ExploitType = "webkit" | "kernel" | "pppwn" | "bdjb" | "combo";
export type ExploitStatus = "stable" | "beta" | "experimental" | "theoretical";
export type JailbreakMethod = "browser" | "pppwn" | "bdjb" | "usb";

export interface FirmwareEntry {
  version: string;
  codename?: string;
  released?: string;
  exploitable: boolean;
  methods: JailbreakMethod[];
  exploits: ExploitInfo[];
  goldhen: boolean;
  goldhenVersion?: string;
  recommended?: boolean;
  notes?: string;
}

export interface ExploitInfo {
  name: string;
  type: ExploitType;
  status: ExploitStatus;
  author: string;
  url?: string;
  espCompatible: boolean;
  description: string;
}

export const FIRMWARE_DATABASE: FirmwareEntry[] = [
  // ===== 1.76 =====
  {
    version: "1.76",
    exploitable: true,
    methods: ["browser"],
    exploits: [{
      name: "WebKit Exploit (1.76)",
      type: "webkit",
      status: "stable",
      author: "CTurt, qwertyoruiopz",
      espCompatible: true,
      description: "Primeiro exploit publico do PS4. Apenas homebrew basico.",
    }],
    goldhen: false,
    notes: "Muito antigo. Sem suporte a GoldHEN. Atualize para 5.05 ou 9.00 se possivel.",
  },

  // ===== 4.05 =====
  {
    version: "4.05",
    exploitable: true,
    methods: ["browser"],
    exploits: [{
      name: "WebKit + Kernel Exploit",
      type: "combo",
      status: "stable",
      author: "SpecterDev, qwertyoruiopz",
      espCompatible: true,
      description: "Exploit completo com acesso ao kernel. Suporte a homebrew e backups.",
    }],
    goldhen: false,
    notes: "Funcional mas antigo. Recomenda-se atualizar para 5.05.",
  },

  // ===== 4.55 =====
  {
    version: "4.55",
    exploitable: true,
    methods: ["browser"],
    exploits: [{
      name: "WebKit + Kernel Exploit",
      type: "combo",
      status: "stable",
      author: "SpecterDev, CelesteBlue",
      espCompatible: true,
      description: "Exploit completo. Suporte a HEN.",
    }],
    goldhen: false,
    notes: "Recomenda-se atualizar para 5.05.",
  },

  // ===== 5.05 =====
  {
    version: "5.05",
    exploitable: true,
    methods: ["browser", "bdjb"],
    exploits: [
      {
        name: "WebKit + Kernel (5.05)",
        type: "combo",
        status: "stable",
        author: "SpecterDev, Cryptogenic",
        espCompatible: true,
        description: "Exploit mais estavel e testado. Referencia da cena.",
      },
      {
        name: "BD-JB (Lapse)",
        type: "bdjb",
        status: "stable",
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via disco Blu-ray. Automatico ao inserir o disco.",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18",
    recommended: true,
    notes: "Firmware classico. Extremamente estavel. Maior compatibilidade com homebrew.",
  },

  // ===== 5.07 =====
  {
    version: "5.07",
    exploitable: true,
    methods: ["browser"],
    exploits: [{
      name: "WebKit + Kernel",
      type: "combo",
      status: "stable",
      author: "SpecterDev",
      espCompatible: true,
      description: "Mesmos exploits do 5.05.",
    }],
    goldhen: true,
    goldhenVersion: "2.4b18",
  },

  // ===== 6.72 =====
  {
    version: "6.72",
    exploitable: true,
    methods: ["browser", "bdjb"],
    exploits: [
      {
        name: "WebKit + Kernel (6.72)",
        type: "combo",
        status: "stable",
        author: "sleirsgoevy",
        espCompatible: true,
        description: "Exploit completo. Boa estabilidade.",
      },
      {
        name: "BD-JB (Lapse)",
        type: "bdjb",
        status: "stable",
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit automatico via disco Blu-ray.",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18",
    recommended: true,
    notes: "Muito popular. Boa compatibilidade com jogos.",
  },

  // ===== 7.02 =====
  {
    version: "7.02",
    exploitable: true,
    methods: ["browser", "bdjb"],
    exploits: [
      {
        name: "pOOBs4 WebKit + Kernel",
        type: "combo",
        status: "stable",
        author: "sleirsgoevy, ChendoChap",
        espCompatible: true,
        description: "Exploit completo via navegador.",
      },
      {
        name: "BD-JB (Lapse)",
        type: "bdjb",
        status: "stable",
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via disco Blu-ray gravado.",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18",
  },

  // ===== 7.55 =====
  {
    version: "7.55",
    exploitable: true,
    methods: ["browser", "bdjb"],
    exploits: [
      {
        name: "WebKit + Kernel (7.55)",
        type: "combo",
        status: "stable",
        author: "sleirsgoevy",
        espCompatible: true,
        description: "Exploit via navegador. Taxa de sucesso moderada.",
      },
      {
        name: "BD-JB (Lapse)",
        type: "bdjb",
        status: "stable",
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via disco Blu-ray.",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18",
  },

  // ===== 9.00 =====
  {
    version: "9.00",
    exploitable: true,
    methods: ["browser", "pppwn", "bdjb"],
    exploits: [
      {
        name: "psFree WebKit + Kernel",
        type: "combo",
        status: "stable",
        author: "abc, psfree team",
        espCompatible: true,
        description: "Exploit via navegador. Muito estavel.",
      },
      {
        name: "PPPwn",
        type: "pppwn",
        status: "stable",
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via Ethernet (PPPoE). Precisa de computador ou Raspberry Pi. Automatico.",
      },
      {
        name: "BD-JB (Lapse/Henloader)",
        type: "bdjb",
        status: "stable",
        author: "TheFloW, LightningMods",
        espCompatible: false,
        description: "Exploit via disco Blu-ray. Automatico ao abrir o app de disco.",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18",
    recommended: true,
    notes: "Firmware mais popular para jailbreak. 3 metodos disponiveis. Maior taxa de sucesso.",
  },

  // ===== 9.03 / 9.04 =====
  {
    version: "9.03",
    exploitable: true,
    methods: ["pppwn", "bdjb"],
    exploits: [
      {
        name: "PPPwn",
        type: "pppwn",
        status: "stable",
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via Ethernet.",
      },
      {
        name: "BD-JB (Lapse)",
        type: "bdjb",
        status: "stable",
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via Blu-ray.",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18",
  },

  // ===== 9.50 / 9.51 / 9.60 =====
  ...(["9.50", "9.51", "9.60"] as const).map((v) => ({
    version: v,
    exploitable: true,
    methods: ["pppwn", "bdjb"] as JailbreakMethod[],
    exploits: [
      {
        name: "PPPwn",
        type: "pppwn" as ExploitType,
        status: "stable" as ExploitStatus,
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via Ethernet.",
      },
      {
        name: "BD-JB (Lapse)",
        type: "bdjb" as ExploitType,
        status: "stable" as ExploitStatus,
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via Blu-ray.",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18",
  })),

  // ===== 10.00 / 10.01 =====
  ...(["10.00", "10.01"] as const).map((v) => ({
    version: v,
    exploitable: true,
    methods: ["pppwn", "bdjb"] as JailbreakMethod[],
    exploits: [
      {
        name: "PPPwn",
        type: "pppwn" as ExploitType,
        status: "stable" as ExploitStatus,
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via Ethernet.",
      },
      {
        name: "BD-JB (Lapse)",
        type: "bdjb" as ExploitType,
        status: "stable" as ExploitStatus,
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via Blu-ray.",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18",
  })),

  // ===== 10.50 / 10.70 / 10.71 =====
  ...(["10.50", "10.70", "10.71"] as const).map((v) => ({
    version: v,
    exploitable: true,
    methods: ["pppwn", "bdjb"] as JailbreakMethod[],
    exploits: [
      {
        name: "PPPwn",
        type: "pppwn" as ExploitType,
        status: "stable" as ExploitStatus,
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via Ethernet.",
      },
      {
        name: "BD-JB (Lapse)",
        type: "bdjb" as ExploitType,
        status: "stable" as ExploitStatus,
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via Blu-ray.",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18",
  })),

  // ===== 11.00 =====
  {
    version: "11.00",
    exploitable: true,
    methods: ["browser", "pppwn", "bdjb"],
    exploits: [
      {
        name: "Afterglow (WebKit + Kernel)",
        type: "combo",
        status: "stable",
        author: "well0nez, m0zz",
        espCompatible: true,
        description: "Exploit via navegador. Funciona com ESP32.",
      },
      {
        name: "PPPwn",
        type: "pppwn",
        status: "stable",
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via Ethernet.",
      },
      {
        name: "BD-JB (Lapse)",
        type: "bdjb",
        status: "stable",
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via Blu-ray.",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18",
    recommended: true,
    notes: "Ultimo firmware com PPPwn. 3 metodos disponiveis.",
  },

  // ===== 11.50 - 12.02 (Afterglow + BD-JB) =====
  ...(["11.50", "12.00", "12.02"] as const).map((v) => ({
    version: v,
    exploitable: true,
    methods: ["browser", "bdjb"] as JailbreakMethod[],
    exploits: [
      {
        name: "Afterglow (WebKit + Kernel)",
        type: "combo" as ExploitType,
        status: "stable" as ExploitStatus,
        author: "well0nez, m0zz",
        espCompatible: true,
        description: "Exploit via navegador. Funciona com ESP32.",
      },
      {
        name: "BD-JB (Lapse)",
        type: "bdjb" as ExploitType,
        status: "stable" as ExploitStatus,
        author: "TheFloW",
        espCompatible: false,
        description: "Exploit via Blu-ray (ate 12.02).",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18",
  })),

  // ===== 12.50 - 12.52 (Afterglow only, BD-JB patched) =====
  ...(["12.50", "12.52"] as const).map((v) => ({
    version: v,
    exploitable: true,
    methods: ["browser"] as JailbreakMethod[],
    exploits: [
      {
        name: "Afterglow (WebKit + Kernel)",
        type: "combo" as ExploitType,
        status: "stable" as ExploitStatus,
        author: "well0nez, m0zz",
        espCompatible: true,
        description: "Exploit via navegador. BD-JB foi corrigido nesta versao.",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18",
  })),

  // ===== 13.00 - 13.04 =====
  ...(["13.00", "13.02", "13.04"] as const).map((v) => ({
    version: v,
    exploitable: true,
    methods: ["browser"] as JailbreakMethod[],
    exploits: [
      {
        name: "Afterglow (WebKit + Kernel)",
        type: "combo" as ExploitType,
        status: "stable" as ExploitStatus,
        author: "well0nez, m0zz",
        espCompatible: true,
        description: "Exploit via navegador. Funciona com ESP32.",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18",
  })),

  // ===== 13.50 / 13.52 =====
  ...(["13.50", "13.52"] as const).map((v) => ({
    version: v,
    exploitable: true,
    methods: ["browser"] as JailbreakMethod[],
    exploits: [
      {
        name: "Afterglow (WebKit + Kernel)",
        type: "combo" as ExploitType,
        status: "beta" as ExploitStatus,
        author: "well0nez, m0zz",
        espCompatible: true,
        description: "Exploit via navegador. Patchset especifico necessario.",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18 (beta)",
    notes: "Requer patchset-1352.bin.",
  })),

  // ===== 14.00 =====
  {
    version: "14.00",
    exploitable: true,
    methods: ["browser"],
    exploits: [
      {
        name: "Afterglow (WebKit + Kernel)",
        type: "combo",
        status: "beta",
        author: "well0nez, m0zz",
        espCompatible: true,
        description: "Exploit via navegador. Patchset 14.00 necessario.",
      },
    ],
    goldhen: true,
    goldhenVersion: "2.4b18 (beta)",
    notes: "Ultimo firmware exploitavel. Requer patchset-1400.bin. NAO atualize alem deste.",
  },

  // ===== 14.01+ (NOT exploitable) =====
  {
    version: "14.01+",
    exploitable: false,
    methods: [],
    exploits: [],
    goldhen: false,
    notes: "Nenhum exploit publico disponivel. NAO ATUALIZE se quiser jailbreak.",
  },
];

export function getFirmwareEntry(version: string): FirmwareEntry | undefined {
  return FIRMWARE_DATABASE.find((f) => f.version === version);
}

export function getExploitableFirmwares(): FirmwareEntry[] {
  return FIRMWARE_DATABASE.filter((f) => f.exploitable);
}

export function getEspCompatibleFirmwares(): FirmwareEntry[] {
  return FIRMWARE_DATABASE.filter((f) =>
    f.exploitable && f.exploits.some((e) => e.espCompatible)
  );
}

export function getMethodLabel(method: JailbreakMethod): string {
  switch (method) {
    case "browser": return "Navegador (ESP32)";
    case "pppwn": return "PPPwn (Ethernet)";
    case "bdjb": return "BD-JB (Blu-ray)";
    case "usb": return "USB";
  }
}

export function getMethodColor(method: JailbreakMethod): string {
  switch (method) {
    case "browser": return "text-cyan-400 bg-cyan-950/30 border-cyan-800/30";
    case "pppwn": return "text-purple-400 bg-purple-950/30 border-purple-800/30";
    case "bdjb": return "text-amber-400 bg-amber-950/30 border-amber-800/30";
    case "usb": return "text-emerald-400 bg-emerald-950/30 border-emerald-800/30";
  }
}

export function getStatusLabel(status: ExploitStatus): string {
  switch (status) {
    case "stable": return "Estavel";
    case "beta": return "Beta";
    case "experimental": return "Experimental";
    case "theoretical": return "Teorico";
  }
}

export function getStatusColor(status: ExploitStatus): string {
  switch (status) {
    case "stable": return "text-emerald-400 bg-emerald-950/30";
    case "beta": return "text-amber-400 bg-amber-950/30";
    case "experimental": return "text-orange-400 bg-orange-950/30";
    case "theoretical": return "text-red-400 bg-red-950/30";
  }
}
