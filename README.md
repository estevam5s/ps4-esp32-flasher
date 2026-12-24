<div align="center">

# PS4 ESP32 Flasher

**Prepara um ESP32 para o jailbreak do PS4 direto pelo navegador, sem instalar a IDE do Arduino.**

Interface em Next.js que grava o firmware no ESP32 pela Web Serial (esptool-js), confere se o firmware do console é compatível, faz diagnóstico da placa e monta o pacote completo para baixar. Companheiro do repositório [esp32-ps4-jailbreak](https://github.com/estevam5s/esp32-ps4-jailbreak).

[Firmware do ESP32](https://github.com/estevam5s/esp32-ps4-jailbreak)

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Web Serial](https://img.shields.io/badge/Web_Serial-esptool--js-E7352C?style=flat-square&logo=espressif&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

</div>

> **Vai continuar o projeto (pessoa ou agente de IA)?** A Web Serial só existe no Chrome e no Edge (desktop). A tabela de
> compatibilidade fica em `src/lib/firmware-db.ts`; os arquivos que vão para a placa, em `public/firmware/`.

---

## Sumário

1. [Em números](#em-números)
2. [Como funciona em 30 segundos](#como-funciona-em-30-segundos)
3. [Páginas](#páginas)
4. [Estrutura do repositório](#estrutura-do-repositório)
5. [Rodar localmente](#rodar-localmente)
6. [Problemas comuns](#problemas-comuns)
7. [Licença](#licença)

---

## Em números

| Item | Quantidade |
|---|---|
| Páginas | 4 (gravar, firmware, diagnóstico e manual) |
| Versões de firmware do console na tabela | 22, de 1.76 a 14.00 |
| Chips suportados | ESP32, ESP32-S2, ESP32-S3 e ESP32-C3 |
| Drivers USB | CP210x, CH340, FTDI e USB nativo |
| Payloads | GoldHEN e PS4-HEN |

---

## Como funciona em 30 segundos

1. Conecte o ESP32 por USB e clique em conectar: o navegador pede a porta serial.
2. Escolha a rede Wi-Fi do aparelho, o payload e as opções.
3. O site grava o firmware e os arquivos na placa e mostra o progresso.
4. Sem Web Serial? Baixe o pacote completo (sketch e arquivos) e grave pela IDE do Arduino.

---

## Páginas

| Rota | O que faz |
|---|---|
| `/` | Conectar, configurar Wi-Fi e payload, gravar e baixar o pacote completo |
| `/firmware` | Tabela de versões do console e o que funciona em cada uma |
| `/diagnostico` | Testa a placa conectada pela porta serial |
| `/manual` | Passo a passo, inclusive a gravação manual pela IDE do Arduino |

A rota `/api/generate-sketch` gera o `.ino` com as opções escolhidas.

---

## Estrutura do repositório

```
src/app/            páginas e a rota que gera o sketch
src/components/     barra lateral
src/lib/            serial.ts (Web Serial), firmware-db.ts (compatibilidade), payloads.ts
public/firmware/    sketch, página do exploit e binários enviados para a placa
```

---

## Rodar localmente

```bash
npm install
npm run dev     # http://localhost:3000 (Chrome ou Edge)
```

---

## Problemas comuns

| Sintoma | Causa e solução |
|---|---|
| Botão de conectar não faz nada | Navegador sem Web Serial; use Chrome ou Edge no computador |
| Porta não aparece | Falta o driver CP210x ou CH340, ou o cabo só carrega (sem dados) |
| Gravação falha no começo | Segure o botão BOOT da placa ao iniciar |

---

## Licença

Software proprietário. Todos os direitos reservados. Uso restrito ao titular do repositório e a quem ele autorizar.
