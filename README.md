<div align="center">

<img src="docs/marca/logo.svg" alt="Logo: PS4 ESP32 Flasher" width="120" />

# PS4 ESP32 Flasher: grava a placa direto pelo navegador

**Ligue o ESP32 no USB, escolha as opções e grave, sem instalar a IDE do Arduino.**

Interface em Next.js que prepara um ESP32 para servir a página usada no próprio PS4. Grava pela Web Serial, confere a versão do console, testa a placa e monta o pacote para gravação manual.

🔗 **Firmware do ESP32:** [github.com/estevam5s/esp32-ps4-jailbreak](https://github.com/estevam5s/esp32-ps4-jailbreak)

> 🤝 **Vai continuar o projeto (você ou outro agente/dev)?** A Web Serial só existe no Chrome e no Edge de computador. A compatibilidade fica em `src/lib/firmware-db.ts` e os arquivos da placa em `public/firmware/`.

<br/>

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Web Serial](https://img.shields.io/badge/Web_Serial-E7352C?style=for-the-badge&logo=espressif&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

</div>

---

## 📑 Sumário

1. [O que é](#-o-que-é)
2. [É um SaaS ou Micro-SaaS?](#-é-um-saas-ou-micro-saas)
3. [Antes de usar](#-antes-de-usar)
4. [Em números](#-em-números)
5. [Como funciona em 30 segundos](#-como-funciona-em-30-segundos)
6. [Páginas](#-páginas)
7. [Estrutura do repositório](#-estrutura-do-repositório)
8. [Rodar localmente](#-rodar-localmente)
9. [Problemas comuns](#-problemas-comuns)
10. [Perguntas frequentes](#-perguntas-frequentes)
11. [Licença](#-licença)

---

## 🎯 O que é

Interface web em Next.js para preparar um ESP32 para o jailbreak do PS4 pelo navegador: grava o firmware via Web Serial (esptool-js), confere a compatibilidade do firmware do console, faz diagnóstico e baixa os pacotes.

---

## 🏷 É um SaaS ou Micro-SaaS?

Ferramenta gratuita de estudo de hardware. Não é um serviço.

---

## ⚠ Antes de usar

- Use apenas no **seu** console. A ferramenta serve para estudo de hardware e para rodar programas próprios.
- Modificar o console pode violar os termos da fabricante, tirar o acesso à rede dela e a garantia.
- Não apoie nem distribua cópias de jogos. Este repositório não inclui nenhuma.
- Faça cópia dos seus dados: o uso é por sua conta e risco.

---

## 📊 Em números

| Item | Quantidade |
|---|---|
| Páginas | 4 (gravar, firmware, diagnóstico e manual) |
| Versões de firmware do console na tabela | 22, de 1.76 a 14.00 |
| Chips suportados | ESP32, ESP32-S2, ESP32-S3 e ESP32-C3 |
| Drivers USB | CP210x, CH340, FTDI e USB nativo |
| Payloads | GoldHEN e PS4-HEN |

---

## ⚡ Como funciona em 30 segundos

1. Conecte o ESP32 por USB e clique em conectar: o navegador pede a porta serial.
2. Escolha a rede Wi-Fi do aparelho, o payload e as opções.
3. O site grava o firmware e os arquivos na placa e mostra o progresso.
4. Sem Web Serial? Baixe o pacote completo (sketch e arquivos) e grave pela IDE do Arduino.

---

## 📌 Páginas

| Rota | O que faz |
|---|---|
| `/` | Conectar, configurar Wi-Fi e payload, gravar e baixar o pacote completo |
| `/firmware` | Tabela de versões do console e o que funciona em cada uma |
| `/diagnostico` | Testa a placa conectada pela porta serial |
| `/manual` | Passo a passo, inclusive a gravação manual pela IDE do Arduino |

A rota `/api/generate-sketch` gera o `.ino` com as opções escolhidas.

---

## 🧠 Estrutura do repositório

```
src/app/            páginas e a rota que gera o sketch
src/components/     barra lateral
src/lib/            serial.ts (Web Serial), firmware-db.ts (compatibilidade), payloads.ts
public/firmware/    sketch, página do exploit e binários enviados para a placa
```

---

## 💻 Rodar localmente

```bash
npm install
npm run dev     # http://localhost:3000 (Chrome ou Edge)
```

---

## 🩹 Problemas comuns

| Sintoma | Causa e solução |
|---|---|
| Botão de conectar não faz nada | Navegador sem Web Serial; use Chrome ou Edge no computador |
| Porta não aparece | Falta o driver CP210x ou CH340, ou o cabo só carrega (sem dados) |
| Gravação falha no começo | Segure o botão BOOT da placa ao iniciar |

---

## ❓ Perguntas frequentes

**Preciso instalar alguma coisa?**
Só o driver USB da placa, em alguns computadores. O resto roda no navegador.

**Existe uma versão no ar?**
Não há endereço público hoje. Rode no seu computador com `npm run dev`.

**Funciona no Safari ou no celular?**
Não. Esses navegadores não têm Web Serial.

---

## 📄 Licença

Software proprietário. Todos os direitos reservados. Uso restrito ao titular do repositório e a quem ele autorizar.

---

<div align="center">

Feito por [Estevam Souza](https://www.estevamsouza.com.br)

</div>
