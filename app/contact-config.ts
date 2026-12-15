// Contact channels shown on the site. WHATSAPP: international number, digits only (e.g. "2609XXXXXXXX").
// Empty = the WhatsApp button stays hidden. Set it and deploy; nothing else changes.
export const WHATSAPP = "260770688389";
export const whatsappLink = (text: string) => (WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}` : "");

// Mobile money (Zambia). Buyers send the kwacha amount to this number, then type the transaction ID on the checkout page;
// the owner confirms it in /admin/business and access unlocks. Rate: USD/ZMW 21.91 on 15 Dec 2026, rounded up for fees.
export const MOMO = { network: "Airtel Money", number: "0770688389", name: "Esiah Kapinga" };
export const ZMW_PER_USD = 22.5;
export const toZmw = (usd: number) => Math.ceil(usd * ZMW_PER_USD);
