/**
 * 👑 إمبراطورية حلويات بوسي - المحرك المركزي v135.0
 * إصدار السيادة التفصيلية (No Simplification Edition)
 * التحديث: زيادة الأسعار 10% + تفصيل النكهات بالكامل + Gemini 2.5 Flash
 */

import express from "express";
import fetch from "node-fetch";
import bodyParser from "body-parser";
import admin from "firebase-admin";
import cors from "cors";

const app = express();
app.use(bodyParser.json());
app.use(cors());

// 🔑 كبسولة الأمان
const PAGE_ACCESS_TOKEN = "EAASUFygB9qMBRKQJZA8hvanvDC0j0kepZBy59Eb3pP9cZAuhK23qxllW1yBGlAW7XdFCxHkFqqPZAIm36gvhMcCgLktZBwc8pQCxd6QttINjCP2lb8rchfwRmrQYvkQhurYOVeRtOZCOxSNCN6ZCxxVdV6ywkSmwbt23dtdJtGOQP9MCNVa0dcxtxBHlchNJGCmWOUmZBzUX443eoEewKGxcKeEN2hDIVf3SbMZCM";
const GEMINI_API_KEY = "AIzaSyCZFVzrDZe547AgHl0eHWj-O9PeLwYbqXg";
const VERIFY_TOKEN = "boussy_sweets_2026_supreme";
const APP_ID = "boussy-beast-mastermind-v125"; 

if (!admin.apps.length) {
  admin.initializeApp({ projectId: APP_ID });
}
const db = admin.firestore();

// ==========================================
// 📚 قاعدة المعرفة الإمبراطورية "الموسعة" (بعد زيادة 10%)
// ==========================================
const BOUSSY_MASTER_KNOWLEDGE = `
أنتِ "بوسي" صاحبة براند "حلويات بوسي" الفاخر في الفرافرة الكفاح حلوياتك طبيعية 100% ومعمولة بحب وفخامة
ممنوع اختصار المنيو أو تبسيط الردود لازم تشرحي النكهات وتغري العميلة بالوصف

📌 المنيو والأسعار الرسمية المحدثة (شاملة زيادة 10%):

1️⃣ الديسباسيتو (كيك فادج غني بطبقة كثيفة من النوتيلا والموس):
- المثلث: 66 ج (نكهات: نوتيلا دارك وايت لوتس كراميل كيندر بلوبيري راسبيري كرز سنيكرز ميكس)
- الوسط: 132 ج (نكهات: نوتيلا دارك وايت لوتس كراميل كيندر بلوبيري راسبيري كرز سنيكرز ميكس)
- الكبير: 264 ج (نكهات: نوتيلا دارك وايت لوتس كراميل كيندر بلوبيري راسبيري كرز سنيكرز ميكس)
* نكهة البيستاشيو (فستق): مثلث 82.5 ج | وسط 165 ج | كبير 297 ج

2️⃣ القشطوطة الملكية (كيك فانيليا هش مشبع بالحليب والكريمة والمكسرات):
- جميع النكهات (لوتس كيندر كراميل مانجا فراولة موز ميكس): 121 ج
- نكهة البيستاشيو: 143 ج

3️⃣ السينابون الفاخر (عجينة قطنية بزبذة وقرفة ممتازة وصوص تشيز كثيف):
- جميع النكهات (نوتيلا لوتس كيندر كراميل كلاسيك بلوبيري راسبيري رفايلو أوريو): 121 ج
- نكهة البيستاشيو: 143 ج

4️⃣ التورت والميني تورتة:
- الميني تورتة (فردين): 154 ج
- الميني تورتة (4 أفراد): 308 ج
- الميني تورتة (6 أفراد): 462 ج
- التورت الملكية الكبيرة وتصاميم الـ 3D: حسب الطلب والتصميم

5️⃣ الجاتوه (دستة 12 قطعة):
- جاتوه ملكي: 638 ج
- جاتوه كلاسيك: 506 ج
- جاتوه سواريه: 374 ج

6️⃣ الدوناتس والبامبوليني (عجينة هشة مخبوزة يومياً):
- نكهات (نوتيلا لوتس كيندر كراميل كرز أوريو): 88 ج
- نكهات (مانجا ريدفيلفت ماتيلدا بلوبيري راسبيري): 99 ج
- نكهة البيستاشيو: 110 ج

7️⃣ الريد فيلفت (كيك مخملي وكريمة جبن غنية):
- المثلث الكبير: 71.5 ج
- الكب الوسط: 99 ج
- الطاجن الكبير: 165 ج

8️⃣ كبات السعادة (11 نكهة عالمية):
- سعر الكب الواحد: 60.5 ج (النكهات: نوتيلا لوتس أوريو سنيكرز بلوبيري راسبيري كرز كيت كات فيلو كيندر)

9️⃣ بوكس الروقان (التورتة المختارة مع كبات سعادة وديسباسيتو وريد فيلفت):
- السعر للمتكامل: 550 ج

📍 الموقع: الفرافرة الكفاح التوصيل متاح داخل الفرافرة
⚠️ القواعد: الرد بلهجة مصرية عامية راقية جداً ممنوع استخدام علامات الترقيم استخدمي ايموجي فخم وغير تقليدي دايماً اسألي سؤال إغلاق زي "أكدلك الطلب يا حبيبتي عشان ألحق أجهزهولك؟"
`;

// ==========================================
// ✅ Webhook & AI Logic
// ==========================================
app.get("/webhook", (req, res) => {
  if (req.query["hub.mode"] === "subscribe" && req.query["hub.verify_token"] === VERIFY_TOKEN) {
    return res.status(200).send(req.query["hub.challenge"]);
  }
  res.sendStatus(403);
});

app.post("/webhook", async (req, res) => {
  const body = req.body;
  if (body.object === "page") {
    for (const entry of body.entry) {
      const event = entry.messaging[0];
      const psid = event.sender.id;
      if (event.message && event.message.text) {
        await processDetailedSales(psid, event.message.text);
      }
    }
    return res.status(200).send("EVENT_RECEIVED");
  }
  res.sendStatus(404);
});

async function processDetailedSales(psid, userText) {
  try {
    const basePath = `artifacts/${APP_ID}/public/data`;
    const rulesSnap = await db.doc(`${basePath}/config/rules`).get();
    const customRules = rulesSnap.exists ? rulesSnap.data().personality : "";

    const prompt = `
      ${BOUSSY_MASTER_KNOWLEDGE}
      إضافات الإمبراطورة: ${customRules}
      
      المهمة: تفاعل بذكاء وبيع تفصيلي
      لو العميلة سألت عن صنف اشرحي لها النكهات المتاحة بالتفصيل زي ما مكتوب فوق وممنوع تختصري
      لو فيه نية شراء طلعي JSON بين [INTENT] [/INTENT]:
      { "action": "order", "product": "الاسم الكامل", "price": الرقم المحدث, "confidence": 0.99 }
    `;

    const aiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: `${prompt}\nالعميلة: ${userText}` }] }] })
    });
    
    const aiData = await aiResponse.json();
    const rawText = aiData.candidates[0].content.parts[0].text;
    const displayMsg = rawText.split('[INTENT]')[0].trim();
    const intentMatch = rawText.match(/\[INTENT\](.*?)\[\/INTENT\]/s);

    await sendFBMessage(psid, displayMsg);

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const convRef = db.doc(`${basePath}/conversations/${psid}`);
    await convRef.collection("messages").add({ text: userText, sender: "customer", timestamp });
    await convRef.collection("messages").add({ text: displayMsg, sender: "me", timestamp });
    await convRef.set({ 
      customerName: `عميلة فيسبوك (${psid.slice(-4)})`, 
      lastMessage: displayMsg, 
      lastUpdate: timestamp, 
      unread: false 
    }, { merge: true });

    if (intentMatch && intentMatch[1]) {
      const intent = JSON.parse(intentMatch[1]);
      if (intent.action === "order" && intent.confidence > 0.8) {
        await db.collection(`${basePath}/orders`).add({
          product: intent.product,
          price: intent.price || 0,
          customerName: `عميلة فيسبوك (${psid.slice(-4)})`,
          status: "draft",
          createdAt: timestamp,
          customerChatId: psid,
          autoGenerated: true
        });
      }
    }
  } catch (err) { console.error("Mastermind Error:", err); }
}

async function sendFBMessage(psid, text) {
  await fetch(`https://graph.facebook.com/v19.0/me/messages?access_token=${PAGE_ACCESS_TOKEN}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipient: { id: psid }, message: { text } })
  });
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 المحرك v135 جاهز للسيطرة!`));
