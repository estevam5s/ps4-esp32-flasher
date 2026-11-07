export interface Payload {
  id: string;
  name: string;
  description: string;
  firmware: string[];
  file: string;
  size: number;
  color: string;
}

export interface PatchSet {
  firmware: string;
  file: string;
  size: number;
}

export const PAYLOADS: Payload[] = [
  {
    id: "goldhen",
    name: "GoldHEN",
    description: "Homebrew Enabler completo - plugins, cheats, FTP, debug settings, game dumper",
    firmware: ["11.00", "11.50", "12.00", "12.50", "13.00", "13.02", "13.04", "13.50", "13.52", "14.00"],
    file: "goldhen.bin",
    size: 297496,
    color: "from-amber-500 to-orange-600",
  },
  {
    id: "hen",
    name: "PS4-HEN",
    description: "Homebrew Enabler leve - instalacao de PKGs e homebrew basico",
    firmware: ["11.00", "11.50", "12.00", "12.50", "13.00", "13.02", "13.04", "13.50", "13.52", "14.00"],
    file: "hen.bin",
    size: 500448,
    color: "from-blue-500 to-indigo-600",
  },
];

export const PATCHSETS: PatchSet[] = [
  { firmware: "13.52", file: "patchset-1352.bin", size: 632 },
  { firmware: "14.00", file: "patchset-1400.bin", size: 641 },
];

export const EXPLOIT_FILES = [
  "host.html", "index.html", "jb.html", "jb.js", "afterglow.js",
  "core.js", "mem.js", "int64.js", "ps4_offsets.js", "launch.js",
  "style.css", "cache.appcache", "meme.png",
  "goldhen.bin", "hen.bin", "patchset-1352.bin", "patchset-1400.bin",
];

export const DEFAULT_CONFIG = {
  ssid: "PS4-JB",
  password: "12345678",
  payload: "goldhen" as const,
  autostart: true,
  autoStartSeconds: 8,
};
