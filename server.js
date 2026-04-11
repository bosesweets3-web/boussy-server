```javascript
/**
 * 👑 إمبراطورية حلويات بوسي - المحرك المركزي v125.0
 * الإصدار الشامل المغذى بالمنيو والذكاء البيعي
 * الربط: Facebook Messenger + Firestore Admin + Gemini Pro 2.5
 */

import express from "express";
import fetch from "node-fetch";
import bodyParser from "body-parser";
import admin from "firebase-admin";
import cors from "cors";

const app = express();
app.use(bodyParser.json());
app.use(cors());

// ============================================================
// 🔑 كبسولة الأمان (المفاتيح الإمبراطورية)
// ============================================================
const PAGE_ACCESS_TOKEN = "EAASUFygB9qMBRKQJZA8hvanvDC0j0kepZBy59Eb3pP9cZAuhK23qxllW1yBGlAW7XdFCxHkFqqPZAIm36gvhMcCgLktZBwc8pQCxd6QttINjCP2lb8rchfwRmrQYvkQhurYOVeRtOZCOxSNCN6ZCxxVdV6ywkSmwbt23dtdJtGOQP9MCNVa0dcxtxBHlchNJGCmWOUmZBzUX443eoEewKGxcKeEN2hDIVf3SbMZCM";
const GEMINI_API_KEY = "AIzaSyCZFVzrDZe547AgHl0eHWj-O9PeLwYbqXg";
const VERIFY_TOKEN = "boussy_sweets_2026_supreme";
const APP_ID = "boussy-beast-mastermind-v125"; // هوية المشروع

// تهيئة Firestore (المخ المركزي)
if (!admin.apps.length) {
  admin.initializeApp({ projectId: APP_ID });
}
const db = admin.firestore();

// ============================================================
// 📚 قاعدة المعرفة "المغذاة" (تم استخراجها من المنيو.pdf الخاص بكِ)
// ============================================================
const BOUSSY_FULL_KNOWLEDGE = `
أنتِ بوسي، صاحبة "حلويات بوسي" في الفرافرة. حلوياتك طبيعية 100% وبدون إضافات صناعية.
📍 المنيو الرسمية والأسعار:
- الديسباسيتو (كيك فادج ونوتيلا وموس): مثلث (60ج)، وسط (120ج)، كبير (240ج). نكهات (نوتيلا، لوتس، كراميل، كيندر، بلوبيري، راسبيري، كرز، سنيكرز). *البيستاشيو أغلى (75/150/270).
- التورت الملكية: تصميمات 3D فاخرة - السعر حسب الطلب.
- الميني تورتة: فردين (140ج)، 4 أفراد (280ج)، 6 أفراد (420ج).
- الجاتوه: دستة ملكي (580ج)، كلاسيك (460ج)، سواريه (340ج).
- القشطوطة (كيك مشرب حليب وكريمة): نكهات لوتس/كيندر/مانجا/موز/ميكس (110ج). بيستاشيو (130ج).
- الدوناتس والبامبوليني: نكهات عادية (80ج)، مانجا/ريدفيلفت (90ج)، بيستاشيو (100ج).
- السينابون (زبدة وقرفة فاخرة): نكهات عادية (110ج)، بيستاشيو (130ج).
- الريد فيلفت: مثلث (65ج)، كب (90ج)، طاجن (150ج).
- كبات السعادة: 11 نكهة عالمية بـ 55ج للكب.
- الموقع: الفرافرة - الكفاح. التوصيل متاح.
`;

// ============================================================
// ✅ الويب هوك (نقطة الربط مع فيسبوك)
// ============================================================
app.get("/webhook", (req, res) => {
  if (req.query["hub.mode"] === "subscribe" && req.query["hub.verify_token"] === VERIFY_TOKEN) {
    console.log("✅ المقر الإمبراطوري تم ربطه بفيسبوك!");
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
        console.log(`📩 استقبال رسالة من ${psid}: ${event.message.text}`);
        await runSovereignSalesEngine(psid, event.message.text);
      }
    }
    return res.status(200).send("EVENT_RECEIVED");
  }
  res.sendStatus(404);
});

// ============================================================
// 🧠 محرك السيطرة البيعية (AI Sales Executive)
// ============================================================
async function runSovereignSalesEngine(psid, userText) {
  try {
    const basePath = `artifacts/${APP_ID}/public/data`;
    
    // سحب القواعد المخصصة من الأبلكيشن الوردي
    const rulesSnap = await db.doc(`${basePath}/config/rules`).get();
    const rules = rulesSnap.exists ? rulesSnap.data() : { personality: "راقية وفرفوشة", salesSteps: "ترحيب -> عرض منيو -> إغلاق" };

    const prompt = `
      ${BOUSSY_FULL_KNOWLEDGE}
      شخصيتك وقواعدك: ${rules.personality} | ${rules.salesSteps}
      المحادثة السابقة مع العميلة كانت تدور حول طلباتها.
      
      المهمة: ردي بلهجة مصرية عامية "شيك" جداً.
      1. اقترحي أصناف مكملة (Upsell) بذكاء.
      2. لو العميلة قررت تشتري صنف، ردي بكلمتين ذوق وطلعي الـ JSON ده في آخر الرد بين [INTENT] [/INTENT]:
      { "action": "order", "product": "اسم الصنف الدقيق", "price": الرقم, "confidence": 0.99 }
      دايماً اسألي: "أكدلك الطلب يا حبيبتي عشان ألحق أجهزهولك؟"
    `;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: `${prompt}\nالعميلة بتقول حالياً: ${userText}` }] }] })
    });
    
    const aiData = await response.json();
    const rawText = aiData.candidates[0].content.parts[0].text;
    const displayMsg = rawText.split('[INTENT]')[0].trim();
    const intentMatch = rawText.match(/\[INTENT\](.*?)\[\/INTENT\]/s);

    // 📤 إرسال لماسنجر
    await sendFBMessage(psid, displayMsg);

    // 💾 مزامنة Firestore (المزامنة اللحظية)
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

    // 🎯 الأتمتة: تسجيل مسودة أوردر تلقائي لو فيه نية شراء
    if (intentMatch && intentMatch[1]) {
      try {
        const intent = JSON.parse(intentMatch[1]);
        if (intent.action === "order" && intent.confidence > 0.8) {
          await db.collection(`${basePath}/orders`).add({
            product: intent.product,
            price: intent.price,
            customerName: `عميلة فيسبوك (${psid.slice(-4)})`,
            status: "draft",
            createdAt: timestamp,
            customerChatId: psid,
            autoGenerated: true,
            confirmed: false
          });
          console.log("🤖 تم "صيد" أوردر تلقائي بنجاح!");
        }
      } catch (e) { console.error("JSON Error", e); }
    }
  } catch (err) { console.error("Sovereign Engine Error:", err); }
}

async function sendFBMessage(psid, text) {
  await fetch(`https://graph.facebook.com/v19.0/me/messages?access_token=${PAGE_ACCESS_TOKEN}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipient: { id: psid }, message: { text } })
  });
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 محرك حلويات بوسي v125 يعمل بنجاح!`));

```
