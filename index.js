import makeWASocket, { useMultiFileAuthState } from "@whiskeysockets/baileys"
import Pino from "pino"
import qrcode from "qrcode-terminal"

async function connect() {
  const { state, saveCreds } = await useMultiFileAuthState("./auth")
  const sock = makeWASocket({
    logger: Pino({ level: "silent" }),
    printQRInTerminal: true,
    auth: state
  })

  sock.ev.on("creds.update", saveCreds)

  sock.ev.on("connection.update", ({ connection }) => {
    if (connection === "open") console.log("📲 BOT CONNECTED!")
  })

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message) return

    const from = msg.key.remoteJid
    const text = msg.message.conversation || ""

    console.log("📩 Received:", text)

    if (text.toLowerCase() === "hi") {
      await sock.sendMessage(from, { text: "👋 Hello! Bot online 🔥" })
    }
  })
}

connect()
