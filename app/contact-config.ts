// Contact channels shown on the site. WHATSAPP: international number, digits only (e.g. "2609XXXXXXXX").
// Empty = the WhatsApp button stays hidden. Set it and deploy; nothing else changes.
export const WHATSAPP = "260770688389";
export const whatsappLink = (text: string) => (WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}` : "");
