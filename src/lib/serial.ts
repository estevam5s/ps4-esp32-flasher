export interface SerialState {
  connected: boolean;
  port: SerialPort | null;
  reader: ReadableStreamDefaultReader<Uint8Array> | null;
  chipInfo: string;
}

export async function connectSerial(): Promise<SerialPort> {
  if (!("serial" in navigator)) {
    throw new Error("Web Serial API nao suportada. Use o Google Chrome.");
  }
  const port = await navigator.serial.requestPort({
    filters: [
      { usbVendorId: 0x10c4 }, // CP210x
      { usbVendorId: 0x1a86 }, // CH340
      { usbVendorId: 0x0403 }, // FTDI
      { usbVendorId: 0x303a }, // Espressif USB
    ],
  });
  await port.open({ baudRate: 115200 });
  return port;
}

export async function disconnectSerial(port: SerialPort) {
  try {
    await port.close();
  } catch {
    // already closed
  }
}

export async function readSerial(
  port: SerialPort,
  onData: (text: string) => void,
  signal: AbortSignal
): Promise<void> {
  const decoder = new TextDecoder();
  while (port.readable && !signal.aborted) {
    const reader = port.readable.getReader();
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done || signal.aborted) break;
        if (value) onData(decoder.decode(value));
      }
    } catch {
      // reader cancelled
    } finally {
      reader.releaseLock();
    }
  }
}

export async function writeSerial(port: SerialPort, data: string) {
  if (!port.writable) return;
  const writer = port.writable.getWriter();
  const encoder = new TextEncoder();
  await writer.write(encoder.encode(data));
  writer.releaseLock();
}
