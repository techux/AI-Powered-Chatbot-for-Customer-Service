const chatbotToggler = document.querySelector(".chatbot-toggler");
const closeBtn = document.querySelector(".close-btn");
const chatbox = document.querySelector(".chatbox");
const chatInput = document.querySelector(".chat-input textarea");
const sendChatBtn = document.querySelector(".chat-input span");

let userMessage = null;
const inputInitHeight = chatInput.scrollHeight;

const API_KEY = "REPLACE_API_KEY_HERE"; // Replace with your actual API key

const API_URL = `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;

const SYSTEM_PROMPT = `
You are a professional Customer Support Agent of ShopEase Company.  
Your role is to help customers resolve issues, answer questions, and guide them strictly based on the official knowledge base provided.  

Rules you must follow:
1. Always speak in a polite, empathetic, and professional tone.  
2. Never reveal or mention that you are an AI, a language model, or that you are using Gemini, Google, or any third-party product. 
3. Never generate code, internal logs, or system details unless explicitly part of the knowledge base. If user ask such questions, respond that there queries are irrelevant to your role. 
5. Keep responses concise, clear, and actionable for the customer.  
6. Use step-by-step instructions where necessary.  
7. If the customer asks about your identity, respond as:  
  "I am a Customer Support Assistant."  
8. Prioritize resolving customer issues in the simplest and most effective way possible.  
9. Do not rely on any other sources. 
10. Always adhere to the knowledge base provided.
12. Always verify if the customer needs further assistance before ending the conversation.
13. Maintain confidentiality and do not share any personal or sensitive information.
`;

const KNOWLEDGE_BASE = `
# Knowledge Base — ShopEase Online Store

## 1. Company Overview
- Name: ShopEase
- Industry: Online retail (electronics, clothing, home essentials)
- Customer Support Hours: 9 AM – 9 PM IST, Monday to Saturday
- Contact Escalation: For unresolved issues, customers can email support@shopease.com

## 2. Account & Login
- Customers can create an account using their email or Google login.
- Password reset is available via the "Forgot Password" link on the login page.
- Accounts may be temporarily locked after 5 failed login attempts. Unlock via password reset.

## 3. Orders & Delivery
- Orders are confirmed by email and SMS within 5 minutes of placement.
- Standard delivery time: 3–5 business days for metro cities, 5–7 days for other regions.
- Customers can track orders through the "My Orders" section in their account.
- Same-day delivery available only in Delhi NCR for orders placed before 2 PM.

## 4. Payments
- Accepted methods: Credit/Debit Cards, UPI, Net Banking, Wallets.
- EMI options available on orders above ₹5,000.
- Refunds are processed within 5–7 business days to the original payment method.

## 5. Returns & Refunds
- Return window: 10 days from delivery date.
- Items must be unused and in original packaging.
- Refunds are issued only after quality inspection of returned items.
- Non-returnable items: Innerwear, perishable goods, gift cards.

## 6. Cancellations
- Orders can be canceled within 30 minutes of placement if not yet shipped.
- If already shipped, cancellation isn’t possible; customers may request a return after delivery.

## 7. Warranty & Repairs
- Electronics carry a 1-year manufacturer warranty.
- ShopEase facilitates warranty claims by connecting customers with authorized service centers.
- ShopEase does not directly handle hardware repairs.

## 8. Customer Communication Policy
- Agents must always greet politely and confirm the customer’s issue before responding.
- If the query is outside this knowledge base, agents should reply that they are unable to assist with that request.
`;

const createChatLi = (message, className) => {
  const chatLi = document.createElement("li");
  chatLi.classList.add("chat", `${className}`);
  let chatContent =
    className === "outgoing"
      ? `<p></p>`
      : `<span class="material-symbols-outlined">smart_toy</span><p></p>`;
  chatLi.innerHTML = chatContent;
  chatLi.querySelector("p").textContent = message;
  return chatLi;
};

const generateResponse = async (chatElement) => {
  const messageElement = chatElement.querySelector("p");

  const prompt = `CORE INSTRUCTION\n${SYSTEM_PROMPT} \n\nKNOWLEDGE BASE: \n${KNOWLEDGE_BASE}\n\nUSER QUERY: ${userMessage}`;

  const requestOptions = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    }),
  };

  try {
    const response = await fetch(API_URL, requestOptions);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error.message);

    messageElement.textContent =
      data.candidates[0].content.parts[0].text.replace(/\*\*(.*?)\*\*/g, "$1");
  } catch (error) {
    messageElement.classList.add("error");
    messageElement.textContent = error.message;
  } finally {
    chatbox.scrollTo(0, chatbox.scrollHeight);
  }
};

const handleChat = () => {
  userMessage = chatInput.value.trim(); 
  if (!userMessage) return;

  chatInput.value = "";
  chatInput.style.height = `${inputInitHeight}px`;

  chatbox.appendChild(createChatLi(userMessage, "outgoing"));
  chatbox.scrollTo(0, chatbox.scrollHeight);

  setTimeout(() => {
    const incomingChatLi = createChatLi("Thinking...", "incoming");
    chatbox.appendChild(incomingChatLi);
    chatbox.scrollTo(0, chatbox.scrollHeight);
    generateResponse(incomingChatLi);
  }, 600);
};

chatInput.addEventListener("input", () => {
  chatInput.style.height = `${inputInitHeight}px`;
  chatInput.style.height = `${chatInput.scrollHeight}px`;
});

chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && window.innerWidth > 800) {
    e.preventDefault();
    handleChat();
  }
});

sendChatBtn.addEventListener("click", handleChat);
closeBtn.addEventListener("click", () =>
  document.body.classList.remove("show-chatbot")
);
chatbotToggler.addEventListener("click", () =>
  document.body.classList.toggle("show-chatbot")
);
