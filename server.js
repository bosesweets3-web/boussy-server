import express from "express";
import fetch from "node-fetch";
import bodyParser from "body-parser";

const app = express();
app.use(bodyParser.json());

// 🔑 بياناتك (تم إضافتها)
const PAGE_ACCESS_TOKEN = "EAASUFygB9qMBRKQJZA8hvanvDC0j0kepZBy59Eb3pP9cZAuhK23qxllW1yBGlAW7XdFCxHkFqqPZAIm36gvhMcCgLktZBwc8pQCxd6QttINjCP2lb8rchfwRmrQYvkQhurYOVeRtOZCOxSNCN6ZCxxVdV6ywkSmwbt23dtdJtGOQP9MCNVa0dcxtxBHlchNJGCmWOUmZBzUX443eoEewKGxcKeEN2hDIVf3SbMZCM";

const VERIFY_TOKEN = "boussy_verify_token";

// 🔗 توثيق فيسبوك (Verification)
app.get("/webhook", (req, res) => {
const mode = req.query["hub.mode"];
const token = req.query["hub.verify_token"];
const challenge = req.query["hub.challenge"];

if (mode && token === VERIFY_TOKEN) {
console.log("✅ تم الربط بنجاح مع فيسبوك");
return res.status(200).send(challenge);
} else {
console.log("❌ فشل التحقق");
res.sendStatus(403);
}
});

// 📩 استقبال رسائل العملاء
app.post("/webhook", async (req, res) => {
const body = req.body;

if (body.object === "page") {
for (const entry of body.entry) {
const event = entry.messaging[0];
const senderId = event.sender.id;

  if (event.message && event.message.text) {
    const userText = event.message.text;

    console.log("📩 رسالة جديدة:", userText);

    // رد تلقائي بسيط (هنطوره بعدين)
    await sendMessage(senderId, "أهلاً يا قمر ❤️ نورتينا في حلويات بوسي 😍");
  }
}

res.status(200).send("EVENT_RECEIVED");

} else {
res.sendStatus(404);
}
});

// 📤 إرسال رسالة للعميل
async function sendMessage(psid, text) {
await fetch("https://graph.facebook.com/v19.0/me/messages?access_token=${PAGE_ACCESS_TOKEN}", {
method: "POST",
headers: {
"Content-Type": "application/json"
},
body: JSON.stringify({
recipient: { id: psid },
message: { text }
})
});
}

// 🚀 تشغيل السيرفر
app.listen(3000, () => {
console.log("🚀 السيرفر شغال على بورت 3000");
});
