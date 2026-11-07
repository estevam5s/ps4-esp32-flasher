"use client";

import { useState } from "react";
import {
  ShoppingCart, Download, Cpu, Wifi, MonitorSmartphone,
  Wrench, AlertTriangle, HelpCircle, ChevronDown, ChevronUp,
  Zap, Cable, Globe, Play, CheckCircle2, XCircle, RefreshCw,
  Info, BookOpen
} from "lucide-react";
import Sidebar from "@/components/sidebar";

type Section = "materiais" | "arduino" | "flashar" | "ps4-config" | "usar" | "problemas" | "faq";

function Accordion({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-gray-800/40 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 bg-gray-900/30 hover:bg-gray-900/50 transition text-left"
      >
        <span className="font-medium text-sm">{title}</span>
        {open ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
      </button>
      {open && <div className="p-4 text-sm text-gray-400 space-y-3">{children}</div>}
    </div>
  );
}

function StepCard({ number, title, children, icon: Icon }: { number: number; title: string; children: React.ReactNode; icon: React.ElementType }) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center shrink-0">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center text-white font-bold text-sm">
          {number}
        </div>
        <div className="w-px flex-1 bg-gray-800 mt-2" />
      </div>
      <div className="pb-8 flex-1">
        <div className="flex items-center gap-2 mb-2">
          <Icon className="w-4 h-4 text-cyan-400" />
          <h3 className="font-semibold">{title}</h3>
        </div>
        <div className="text-sm text-gray-400 space-y-2">{children}</div>
      </div>
    </div>
  );
}

function InfoBox({ type, children }: { type: "info" | "warning" | "success"; children: React.ReactNode }) {
  const styles = {
    info: "bg-blue-950/20 border-blue-800/30 text-blue-300",
    warning: "bg-amber-950/20 border-amber-800/30 text-amber-300",
    success: "bg-emerald-950/20 border-emerald-800/30 text-emerald-300",
  };
  const icons = {
    info: Info,
    warning: AlertTriangle,
    success: CheckCircle2,
  };
  const Icon = icons[type];
  return (
    <div className={`flex gap-3 p-3 rounded-xl border ${styles[type]}`}>
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <div className="text-xs">{children}</div>
    </div>
  );
}

export default function ManualPage() {
  const [activeSection, setActiveSection] = useState<Section>("materiais");

  const sections: { id: Section; icon: React.ElementType; label: string }[] = [
    { id: "materiais", icon: ShoppingCart, label: "O que comprar" },
    { id: "arduino", icon: Download, label: "Instalar Arduino" },
    { id: "flashar", icon: Cpu, label: "Flashar o ESP32" },
    { id: "ps4-config", icon: MonitorSmartphone, label: "Configurar PS4" },
    { id: "usar", icon: Play, label: "Como usar" },
    { id: "problemas", icon: Wrench, label: "Problemas" },
    { id: "faq", icon: HelpCircle, label: "FAQ" },
  ];

  return (
    <div className="min-h-screen bg-[#0a0e17]">
      <Sidebar />
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-900/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 pl-64 max-w-none px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-cyan-400" />
            <h1 className="text-2xl font-bold">Manual Completo</h1>
          </div>
          <p className="text-sm text-gray-500">Guia passo a passo para configurar o ESP32 e desbloquear o PS4</p>
        </div>

        {/* How it works overview */}
        <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Como funciona</h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-4">
            {[
              { icon: Cpu, label: "ESP32", desc: "Cria rede WiFi e serve o exploit" },
              { icon: Wifi, label: "PS4 conecta", desc: "PS4 entra na rede WiFi do ESP32" },
              { icon: Globe, label: "Navegador", desc: "Voce abre o navegador e digita qualquer URL" },
              { icon: Zap, label: "Jailbreak", desc: "Exploit roda e ativa o GoldHEN" },
            ].map((item) => (
              <div key={item.label} className="text-center p-4 bg-gray-800/20 rounded-xl">
                <item.icon className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
                <div className="text-sm font-semibold">{item.label}</div>
                <div className="text-xs text-gray-500 mt-1">{item.desc}</div>
              </div>
            ))}
          </div>
          <InfoBox type="info">
            O ESP32 funciona como um servidor web local. Ele cria uma rede WiFi, e quando o PS4 conecta
            nessa rede e abre o navegador, o ESP32 redireciona qualquer URL para a pagina do exploit.
            O exploit roda no navegador do PS4 e injeta o payload (GoldHEN) na memoria.
          </InfoBox>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <nav className="space-y-1">
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition text-left ${
                  activeSection === s.id
                    ? "bg-cyan-950/40 text-cyan-400 border border-cyan-800/30"
                    : "text-gray-400 hover:bg-gray-800/30 hover:text-gray-200"
                }`}
              >
                <s.icon className="w-4 h-4" />
                {s.label}
              </button>
            ))}
          </nav>

          {/* Content */}
          <div className="lg:col-span-3 space-y-6">

            {/* MATERIAIS */}
            {activeSection === "materiais" && (
              <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-cyan-400" />
                  O que voce precisa comprar
                </h2>

                <div className="space-y-4">
                  <div className="p-4 bg-gray-800/20 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-cyan-400">ESP32 DevKit</h3>
                      <span className="text-xs px-2 py-1 bg-emerald-950/30 text-emerald-400 rounded-full">~R$30</span>
                    </div>
                    <p className="text-sm text-gray-400 mb-2">Qualquer modelo com WiFi funciona:</p>
                    <ul className="text-xs text-gray-500 space-y-1 list-disc list-inside">
                      <li><strong>ESP32-WROOM-32</strong> (mais comum, recomendado)</li>
                      <li><strong>ESP32-S3</strong> (mais moderno)</li>
                      <li><strong>NodeMCU-32</strong> (facil de encontrar)</li>
                      <li><strong>ESP32-C3</strong> (menor e mais barato)</li>
                    </ul>
                    <p className="text-xs text-gray-500 mt-2">
                      Onde comprar: Mercado Livre, AliExpress, Casa da Robotica, Shopee
                    </p>
                  </div>

                  <div className="p-4 bg-gray-800/20 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-cyan-400">Cabo USB</h3>
                      <span className="text-xs px-2 py-1 bg-emerald-950/30 text-emerald-400 rounded-full">~R$10</span>
                    </div>
                    <p className="text-sm text-gray-400">
                      Micro-USB ou USB-C (depende do modelo do ESP32).
                      Precisa ser cabo de <strong>dados</strong>, nao apenas de carga.
                    </p>
                    <InfoBox type="warning">
                      Alguns cabos USB baratos sao so de carga e nao transmitem dados.
                      Se o computador nao detectar o ESP32, troque o cabo.
                    </InfoBox>
                  </div>

                  <div className="p-4 bg-gray-800/20 rounded-xl">
                    <h3 className="font-semibold text-amber-400 mb-2">Requisitos do PS4</h3>
                    <ul className="text-sm text-gray-400 space-y-1 list-disc list-inside">
                      <li>Firmware entre <strong>11.00 e 14.00</strong></li>
                      <li>PS4 original, Slim ou Pro</li>
                      <li>Uma porta USB livre</li>
                    </ul>
                    <InfoBox type="warning">
                      Se o firmware do PS4 for superior a 14.00, o exploit NAO funciona.
                      Verifique em: Configuracoes &gt; Sistema &gt; Informacoes do Sistema.
                    </InfoBox>
                  </div>
                </div>
              </div>
            )}

            {/* ARDUINO IDE */}
            {activeSection === "arduino" && (
              <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                  <Download className="w-5 h-5 text-cyan-400" />
                  Instalar o Arduino IDE
                </h2>

                <StepCard number={1} title="Baixe o Arduino IDE" icon={Download}>
                  <p>Acesse <strong>arduino.cc/en/software</strong> e baixe a versao para o seu sistema (Windows, Mac ou Linux).</p>
                  <p>Instale normalmente e abra o programa.</p>
                </StepCard>

                <StepCard number={2} title="Adicione o suporte ao ESP32" icon={Cpu}>
                  <p>No Arduino IDE, va em:</p>
                  <div className="bg-black/30 rounded-lg p-3 font-mono text-xs">
                    Arduino IDE &gt; Preferences (ou Settings)
                  </div>
                  <p>No campo <strong>&quot;Additional Board Manager URLs&quot;</strong>, cole este link:</p>
                  <div className="bg-black/30 rounded-lg p-3 font-mono text-xs break-all select-all">
                    https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
                  </div>
                  <p>Clique OK.</p>
                </StepCard>

                <StepCard number={3} title="Instale a placa ESP32" icon={Wrench}>
                  <p>Va em:</p>
                  <div className="bg-black/30 rounded-lg p-3 font-mono text-xs">
                    Tools &gt; Board &gt; Boards Manager
                  </div>
                  <p>Pesquise <strong>&quot;esp32&quot;</strong> e instale <strong>&quot;esp32 by Espressif Systems&quot;</strong>.</p>
                  <p>Aguarde o download (pode demorar alguns minutos).</p>
                </StepCard>

                <StepCard number={4} title="Instale o plugin LittleFS" icon={Download}>
                  <p>Este plugin e necessario para enviar os arquivos do exploit para o ESP32.</p>
                  <p>Para <strong>Arduino IDE 2.x</strong>:</p>
                  <div className="bg-black/30 rounded-lg p-3 font-mono text-xs break-all">
                    github.com/earlephilhower/arduino-littlefs-upload
                  </div>
                  <p>Baixe o .vsix, coloque na pasta de plugins do Arduino IDE e reinicie.</p>
                  <InfoBox type="info">
                    Siga as instrucoes do README do repositorio para a versao exata do seu Arduino IDE.
                  </InfoBox>
                </StepCard>

                <StepCard number={5} title="Instale o driver USB (se necessario)" icon={Cable}>
                  <p>Se o computador nao reconhecer o ESP32, instale o driver do chip USB:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li><strong>CP210x</strong> (mais comum) - site da Silicon Labs</li>
                    <li><strong>CH340</strong> - site do fabricante WCH</li>
                    <li><strong>FTDI</strong> - site da FTDI</li>
                  </ul>
                  <p>No Mac, pode ser necessario autorizar o driver em Preferencias do Sistema &gt; Seguranca.</p>
                </StepCard>
              </div>
            )}

            {/* FLASHAR */}
            {activeSection === "flashar" && (
              <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-cyan-400" />
                  Flashar o ESP32
                </h2>

                <InfoBox type="info">
                  Voce pode flashar de duas formas: pelo <strong>Arduino IDE</strong> (mais facil)
                  ou pelo <strong>Terminal</strong> (mais rapido). Escolha uma.
                </InfoBox>

                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-amber-400 mb-4">Opcao A: Arduino IDE (Recomendado)</h3>

                  <StepCard number={1} title="Conecte o ESP32 no computador" icon={Cable}>
                    <p>Use o cabo USB. O LED do ESP32 deve acender.</p>
                  </StepCard>

                  <StepCard number={2} title="Abra o sketch" icon={Cpu}>
                    <p>No Arduino IDE:</p>
                    <div className="bg-black/30 rounded-lg p-3 font-mono text-xs">
                      File &gt; Open &gt; esp32-ps4-jailbreak.ino
                    </div>
                  </StepCard>

                  <StepCard number={3} title="Configure a placa" icon={Wrench}>
                    <div className="bg-black/30 rounded-lg p-3 font-mono text-xs space-y-1">
                      <div>Tools &gt; Board &gt; ESP32 Arduino &gt; <strong>&quot;ESP32 Dev Module&quot;</strong></div>
                      <div>Tools &gt; Port &gt; <strong>/dev/cu.usbserial-XXX</strong> (Mac) ou <strong>COM3</strong> (Windows)</div>
                      <div>Tools &gt; Partition Scheme &gt; <strong>&quot;Default 4MB with spiffs&quot;</strong></div>
                      <div>Tools &gt; Upload Speed &gt; <strong>115200</strong> (se 921600 falhar)</div>
                    </div>
                  </StepCard>

                  <StepCard number={4} title="Upload do firmware" icon={Zap}>
                    <p>Clique no botao <strong>Upload</strong> (seta para direita). Aguarde &quot;Done uploading&quot;.</p>
                    <InfoBox type="warning">
                      Se aparecer &quot;Invalid head of packet&quot;, mude o Upload Speed para 115200.
                    </InfoBox>
                  </StepCard>

                  <StepCard number={5} title="Upload dos arquivos (LittleFS)" icon={Zap}>
                    <p>Este passo envia os 17 arquivos do exploit para a memoria do ESP32:</p>
                    <div className="bg-black/30 rounded-lg p-3 font-mono text-xs">
                      Tools &gt; ESP32 Sketch Data Upload
                    </div>
                    <p>Ou no IDE 2.x: <strong>Ctrl+Shift+P</strong> &gt; &quot;Upload LittleFS&quot;</p>
                    <InfoBox type="warning">
                      Feche o Serial Monitor antes deste passo! Se estiver aberto, o upload falha.
                    </InfoBox>
                  </StepCard>

                  <StepCard number={6} title="Verifique" icon={CheckCircle2}>
                    <p>Abra o Serial Monitor (Tools &gt; Serial Monitor, 115200 baud). Voce deve ver:</p>
                    <div className="bg-black/30 rounded-lg p-3 font-mono text-xs text-emerald-400">
                      <div>[PS4-JB] Iniciando...</div>
                      <div>[PS4-JB] LittleFS OK</div>
                      <div>[PS4-JB] 17 arquivos (1053 KB)</div>
                      <div>[PS4-JB] WiFi AP: PS4-JB / 12345678</div>
                      <div>[PS4-JB] Pronto! Conecte o PS4 ao WiFi &apos;PS4-JB&apos;</div>
                    </div>
                  </StepCard>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-800/40">
                  <h3 className="text-sm font-semibold text-amber-400 mb-4">Opcao B: Terminal (Avancado)</h3>

                  <div className="bg-black/30 rounded-xl p-4 font-mono text-xs text-gray-400 space-y-3">
                    <div className="text-gray-500"># 1. Instalar ferramentas</div>
                    <div>pip3 install esptool</div>
                    <div></div>
                    <div className="text-gray-500"># 2. Compilar e upload do firmware (usando arduino-cli)</div>
                    <div>arduino-cli compile --fqbn esp32:esp32:esp32 esp32-ps4-jailbreak/</div>
                    <div>arduino-cli upload --fqbn esp32:esp32:esp32:UploadSpeed=115200 -p /dev/cu.usbserial-XXX esp32-ps4-jailbreak/</div>
                    <div></div>
                    <div className="text-gray-500"># 3. Criar imagem LittleFS e upload</div>
                    <div>mklittlefs -c data -b 4096 -p 256 -s 1441792 littlefs.bin</div>
                    <div>esptool.py --chip esp32 --port /dev/cu.usbserial-XXX write_flash 0x290000 littlefs.bin</div>
                  </div>
                </div>
              </div>
            )}

            {/* PS4 CONFIG */}
            {activeSection === "ps4-config" && (
              <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                  <MonitorSmartphone className="w-5 h-5 text-cyan-400" />
                  Configurar o PS4
                </h2>

                <InfoBox type="success">
                  Esta configuracao e feita <strong>apenas 1 vez</strong>. Depois disso o PS4
                  reconecta automaticamente toda vez que ligar.
                </InfoBox>

                <div className="mt-6">
                  <StepCard number={1} title="Plugue o ESP32 no PS4" icon={Cable}>
                    <p>Desconecte o ESP32 do computador e plugue em uma <strong>porta USB do PS4</strong>.</p>
                    <p>O ESP32 liga automaticamente (recebe energia pela USB do PS4).</p>
                    <p>Aguarde 5 segundos para ele iniciar o WiFi.</p>
                  </StepCard>

                  <StepCard number={2} title="Abra as configuracoes de rede" icon={Wifi}>
                    <div className="bg-black/30 rounded-lg p-3 font-mono text-xs">
                      Configuracoes &gt; Rede &gt; Configurar conexao de Internet
                    </div>
                  </StepCard>

                  <StepCard number={3} title="Selecione WiFi" icon={Wifi}>
                    <p>Escolha <strong>Usar WiFi</strong> &gt; <strong>Personalizado</strong></p>
                  </StepCard>

                  <StepCard number={4} title="Conecte na rede do ESP32" icon={Wifi}>
                    <p>Procure a rede:</p>
                    <div className="bg-black/30 rounded-lg p-4 text-center">
                      <div className="text-lg font-bold text-cyan-400">PS4-JB</div>
                      <div className="text-sm text-gray-500 mt-1">Senha: <span className="text-amber-400 font-mono">12345678</span></div>
                    </div>
                  </StepCard>

                  <StepCard number={5} title="Configuracao de IP" icon={Wrench}>
                    <div className="space-y-2">
                      {[
                        ["Endereco IP", "Automatico"],
                        ["Nome do host DHCP", "Nao especificar"],
                        ["Configuracoes DNS", "Automatico"],
                        ["MTU", "Automatico"],
                        ["Servidor proxy", "Nao usar"],
                      ].map(([label, value]) => (
                        <div key={label} className="flex justify-between items-center py-1.5 border-b border-gray-800/30">
                          <span className="text-gray-400">{label}</span>
                          <span className="font-medium text-emerald-400">{value}</span>
                        </div>
                      ))}
                    </div>
                  </StepCard>

                  <StepCard number={6} title="Teste a conexao" icon={CheckCircle2}>
                    <p>O PS4 vai testar a conexao. O resultado sera:</p>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Obter endereco IP: <strong className="text-emerald-400">Sucesso</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-red-400" />
                        <span>Conexao com a Internet: <strong className="text-red-400">Falha</strong></span>
                      </div>
                    </div>
                    <InfoBox type="info">
                      A &quot;falha&quot; na conexao com a internet e <strong>normal</strong>! O ESP32 nao tem internet
                      - ele so serve o exploit. Isso nao impede o jailbreak.
                    </InfoBox>
                  </StepCard>
                </div>
              </div>
            )}

            {/* COMO USAR */}
            {activeSection === "usar" && (
              <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                  <Play className="w-5 h-5 text-cyan-400" />
                  Como usar (toda vez que ligar o PS4)
                </h2>

                <InfoBox type="info">
                  Depois da configuracao inicial, este e o unico procedimento que voce faz.
                  Sao <strong>2 passos</strong> que levam menos de 30 segundos.
                </InfoBox>

                <div className="mt-6">
                  <StepCard number={1} title="Ligue o PS4" icon={Play}>
                    <p>Com o ESP32 plugado na USB, ligue o PS4 normalmente.</p>
                    <p>O ESP32 liga junto automaticamente e cria a rede WiFi.</p>
                    <p>O PS4 conecta automaticamente na rede &quot;PS4-JB&quot; (ja configurada).</p>
                    <InfoBox type="success">
                      Este passo e automatico - voce nao precisa fazer nada.
                    </InfoBox>
                  </StepCard>

                  <StepCard number={2} title="Abra o navegador do PS4" icon={Globe}>
                    <p>Na tela inicial do PS4, abra o <strong>Navegador de Internet</strong>
                    (icone do navegador na barra de aplicativos).</p>
                    <p>Digite <strong>qualquer URL</strong> na barra de endereco. Exemplos:</p>
                    <div className="flex gap-2 flex-wrap">
                      {["ps4.com", "google.com", "a.com", "1.1.1.1"].map((url) => (
                        <span key={url} className="px-3 py-1 bg-gray-800/50 rounded-lg font-mono text-xs text-cyan-400">{url}</span>
                      ))}
                    </div>
                    <InfoBox type="warning">
                      <strong>NAO use o Guia do Usuario!</strong> Ele usa HTTPS que o ESP32 nao consegue interceptar.
                      Use o <strong>Navegador de Internet</strong> e digite qualquer endereco.
                    </InfoBox>
                  </StepCard>

                  <StepCard number={3} title="Aguarde o jailbreak" icon={Zap}>
                    <p>A pagina do exploit carrega automaticamente. Voce vera:</p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Tela do PS4 Jailbreak com contagem regressiva</li>
                      <li>Apos 8 segundos, o exploit inicia automaticamente</li>
                      <li>Aguarde a mensagem &quot;GoldHEN loaded!&quot;</li>
                      <li>O PS4 esta desbloqueado!</li>
                    </ol>
                    <InfoBox type="warning">
                      Se o exploit falhar (tela congela ou reinicia), tente novamente.
                      E normal precisar de 2-3 tentativas as vezes.
                    </InfoBox>
                  </StepCard>
                </div>

                <div className="mt-8 p-5 bg-gradient-to-r from-cyan-950/20 to-purple-950/20 border border-cyan-800/20 rounded-xl">
                  <h3 className="font-semibold text-cyan-400 mb-3">Dica: Use modo repouso</h3>
                  <p className="text-sm text-gray-400">
                    Se voce usar <strong>modo repouso</strong> em vez de desligar o PS4, o jailbreak
                    <strong> continua ativo</strong> quando o PS4 acordar. Voce so precisa refazer o processo
                    quando desligar completamente ou faltar energia.
                  </p>
                </div>
              </div>
            )}

            {/* PROBLEMAS */}
            {activeSection === "problemas" && (
              <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                  <Wrench className="w-5 h-5 text-cyan-400" />
                  Solucao de problemas
                </h2>

                <div className="space-y-3">
                  <Accordion title="PS4 nao conecta no WiFi do ESP32" defaultOpen>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Espere 10 segundos apos ligar o PS4 antes de verificar</li>
                      <li>Verifique se o ESP32 esta recebendo energia (LED aceso)</li>
                      <li>Va em Configuracoes &gt; Rede e &quot;esqueca&quot; a rede PS4-JB, depois reconecte</li>
                      <li>Verifique se a senha esta correta: <strong>12345678</strong></li>
                      <li>Tente com outro cabo USB</li>
                    </ul>
                  </Accordion>

                  <Accordion title="Navegador mostra pagina da Sony (nao o exploit)">
                    <p>Isso acontece quando o PS4 <strong>nao esta conectado</strong> ao WiFi do ESP32:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Verifique em Configuracoes &gt; Rede se esta conectado a &quot;PS4-JB&quot;</li>
                      <li>Se estiver conectado a outra rede, desconecte e conecte ao PS4-JB</li>
                      <li>NAO use o Guia do Usuario - use o Navegador de Internet</li>
                    </ul>
                  </Accordion>

                  <Accordion title="Exploit falha / PS4 congela">
                    <ul className="list-disc list-inside space-y-2">
                      <li>E <strong>normal</strong> o exploit falhar as vezes - tente novamente</li>
                      <li>Se congelar, segure o botao de energia do PS4 por 10 segundos para forcar desligamento</li>
                      <li>Ligue novamente e tente o processo</li>
                      <li>Geralmente funciona em 1-3 tentativas</li>
                    </ul>
                  </Accordion>

                  <Accordion title="ESP32 nao liga quando plugado no PS4">
                    <ul className="list-disc list-inside space-y-2">
                      <li>Teste com outro cabo USB (alguns sao so de carga)</li>
                      <li>Teste em outra porta USB do PS4</li>
                      <li>O PS4 fornece 5V na USB mesmo em repouso - o LED do ESP32 deve acender</li>
                    </ul>
                  </Accordion>

                  <Accordion title="Upload do firmware falha (Arduino IDE)">
                    <ul className="list-disc list-inside space-y-2">
                      <li>Mude Upload Speed para <strong>115200</strong> (em vez de 921600)</li>
                      <li>Feche o Serial Monitor antes do upload</li>
                      <li>Verifique se a porta esta correta em Tools &gt; Port</li>
                      <li>Segure o botao BOOT do ESP32 durante o upload</li>
                      <li>Tente outro cabo USB</li>
                    </ul>
                  </Accordion>

                  <Accordion title="Upload LittleFS falha">
                    <ul className="list-disc list-inside space-y-2">
                      <li>Feche o Serial Monitor <strong>antes</strong> do upload</li>
                      <li>Verifique se o Partition Scheme esta em &quot;Default 4MB with spiffs&quot;</li>
                      <li>Se o plugin nao aparece, reinicie o Arduino IDE</li>
                      <li>Alternativa: use o metodo por Terminal (esptool)</li>
                    </ul>
                  </Accordion>

                  <Accordion title="Serial Monitor mostra 'ERRO: LittleFS falhou!'">
                    <ul className="list-disc list-inside space-y-2">
                      <li>Os arquivos do exploit nao foram enviados para o ESP32</li>
                      <li>Faca o upload dos dados (LittleFS) novamente</li>
                      <li>Se usar Terminal: verifique se o tamanho da imagem e 1441792 bytes</li>
                    </ul>
                  </Accordion>
                </div>
              </div>
            )}

            {/* FAQ */}
            {activeSection === "faq" && (
              <div className="bg-gray-900/50 border border-gray-800/40 rounded-2xl p-6">
                <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-cyan-400" />
                  Perguntas frequentes
                </h2>

                <div className="space-y-3">
                  <Accordion title="Posso deixar o ESP32 sempre plugado no PS4?" defaultOpen>
                    <p><strong>Sim!</strong> Essa e a ideia. O ESP32 recebe energia pela USB do PS4,
                    liga automaticamente quando o PS4 liga e desliga quando o PS4 desliga.
                    Consome muito pouca energia.</p>
                  </Accordion>

                  <Accordion title="O jailbreak e automatico? Nao preciso fazer nada?">
                    <p><strong>Quase.</strong> O unico passo manual e abrir o navegador do PS4 e digitar
                    qualquer URL. Isso e uma limitacao do PS4 - nao ha como forcar o navegador a abrir sozinho.
                    O exploit em si roda automaticamente (auto-inicio em 8 segundos).</p>
                  </Accordion>

                  <Accordion title="O ESP32 substitui o pen drive?">
                    <p><strong>Sim, completamente.</strong> O GoldHEN e servido via WiFi, nao por USB.
                    Todos os 17 arquivos do exploit estao dentro do ESP32. Nao precisa de pen drive.</p>
                  </Accordion>

                  <Accordion title="Precisa de internet para o jailbreak?">
                    <p><strong>Nao.</strong> O ESP32 funciona 100% offline. Ele cria sua propria rede WiFi
                    local. Nao precisa de roteador, nao precisa de internet, nao precisa de computador
                    (apos a configuracao inicial).</p>
                  </Accordion>

                  <Accordion title="O jailbreak sobrevive ao reiniciar o PS4?">
                    <p><strong>Nao.</strong> O jailbreak e temporario - fica ativo enquanto o PS4 esta ligado.
                    Se desligar completamente, precisa refazer o processo (abrir navegador).
                    No <strong>modo repouso</strong>, o jailbreak continua ativo.</p>
                  </Accordion>

                  <Accordion title="Posso usar o PS4 online (PSN) com jailbreak?">
                    <p><strong>Nao recomendado.</strong> A Sony pode banir sua conta e/ou console se detectar
                    o jailbreak. Para jogar online, reconecte o PS4 na sua rede WiFi normal (sem o ESP32).</p>
                  </Accordion>

                  <Accordion title="Posso atualizar o firmware do PS4?">
                    <p><strong>NAO!</strong> Se atualizar para acima de 14.00, o exploit para de funcionar
                    e nao tem como voltar. Mantenha as atualizacoes automaticas <strong>desativadas</strong>.</p>
                    <InfoBox type="warning">
                      Desative em: Configuracoes &gt; Sistema &gt; Downloads automaticos &gt;
                      desmarque &quot;Arquivos de atualizacao do software do sistema&quot;.
                    </InfoBox>
                  </Accordion>

                  <Accordion title="Posso usar qualquer ESP32?">
                    <p><strong>Sim.</strong> Qualquer modelo com WiFi funciona: ESP32, ESP32-S2, ESP32-S3,
                    ESP32-C3. O mais comum e barato e o ESP32-WROOM-32.</p>
                  </Accordion>

                  <Accordion title="Quantos PS4 posso desbloquear com um ESP32?">
                    <p><strong>Quantos quiser.</strong> O ESP32 e reutilizavel. Basta plugar na USB do PS4,
                    configurar o WiFi uma vez, e pronto.</p>
                  </Accordion>

                  <Accordion title="E seguro? Pode estragar o PS4?">
                    <p><strong>O exploit e seguro.</strong> Ele nao modifica o firmware do PS4 permanentemente.
                    No pior caso, se o exploit falhar, o PS4 congela e voce precisa reiniciar.
                    Nenhum dano permanente.</p>
                  </Accordion>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
