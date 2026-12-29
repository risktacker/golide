import type { Metadata } from "next";
import { Footer, Header } from "../shared";
import { ChangeCookies } from "../cookie-choice";
import styles from "../legal.module.css";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How GOLIDE handles information across golidee.com, Studio and GoClip.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage(){
  return <main className={styles.page}>
    <Header/>
    <section className={styles.hero}>
      <div className="shell">
        <p className={styles.kicker}>GOLIDE / LEGAL</p>
        <h1>Privacy Policy</h1>
        <p>This policy explains what information GOLIDE may collect, why it is used, and the choices available to you when you use our website, products, and related services.</p>
        <span className={styles.updated}>Last updated · December 29, 2026</span>
      </div>
    </section>
    <section className={"shell "+styles.content}>
      <div className={styles.copy}>
        <section className={styles.section}><h2>1. Information we collect</h2><p>We may receive information you provide directly, such as your name, email address, account details, the tools and workflows you save and the steps you finish, messages, support requests, and information submitted when using a GOLIDE product or service.</p><p>We may also collect basic technical and usage information such as device or browser type, pages visited, timestamps, referral information, and security or diagnostic events needed to operate and protect the service.</p></section>
        <section className={styles.section}><h2>2. Accounts and authentication</h2><p>When you sign in, an authentication provider may process identity information needed to create and maintain your session. We use that information to provide account access, protect restricted areas, and distinguish administrative access from public access.</p></section>
        <section className={styles.section}><h2>3. Payments and purchases</h2><p>Payments may be handled by third-party checkout providers. GOLIDE does not need to store your full payment-card details when those providers process the transaction. Their own privacy terms also apply to information they process.</p></section>
        <section className={styles.section}><h2>4. How information is used</h2><ul><li>Provide, maintain, secure, and improve GOLIDE services.</li><li>Deliver purchased digital products or requested functionality.</li><li>Authenticate users and protect administrative systems.</li><li>Respond to support, business, or partnership enquiries.</li><li>Measure reliability, diagnose failures, and prevent abuse.</li><li>Meet legal, accounting, security, or compliance obligations where applicable.</li></ul></section>
        <section className={styles.section}><h2>5. Third-party services</h2><p>GOLIDE may rely on third parties for hosting, authentication, storage, analytics, payment processing, communications, and platform integrations. Those providers process information under their own terms and policies. We only use access that is needed for the relevant service or integration.</p></section>
        <section className={styles.section}><h2>6. Data retention and security</h2><p>We retain information only for as long as it is reasonably needed for the purpose it was collected, operational continuity, security, legal obligations, or dispute resolution. We use reasonable technical and organisational safeguards, but no internet service can guarantee absolute security.</p></section>
        <section className={styles.section}><h2>7. Your choices</h2><p>You may contact us to ask about personal information associated with you, request correction, or request deletion where applicable. Some records may need to be retained when required for security, legal, tax, fraud-prevention, or transaction purposes.</p></section>
        <section className={styles.section} id="connected-accounts"><h2>8. YouTube, Instagram and TikTok accounts you connect</h2><p>In GoClip and GOLIDE Studio you can connect your own YouTube, Instagram or TikTok account to publish your clips. You sign in on the platform itself; we never see your password.</p><ul><li>What we receive: your account or channel name and id, and an access token that lets us publish. We do not read your messages, your viewers&apos; data or anything else in the account.</li><li>What we do with it: show you which account is connected, send the clips you choose when you press Post, and read back the link of the post.</li><li>How it is kept: tokens are encrypted, used only by our own servers, never sold, never used for advertising or to train AI, and shared with nobody but the platform they belong to.</li><li>How it ends: press Disconnect in GoClip&apos;s Accounts page, or delete your data there, and the token is deleted at once. You can also remove our access in your <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener">Google account</a>, Instagram or TikTok settings, or write to legal@golidee.com.</li></ul><p>GoClip uses YouTube API Services. By connecting YouTube you also agree to the <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener">YouTube Terms of Service</a>, and the <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google Privacy Policy</a> applies. Our use of information received from Google APIs follows the <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener">Google API Services User Data Policy</a>, including the Limited Use requirements.</p></section>
        <section className={styles.section}><h2>9. Children</h2><p>GOLIDE services are not intentionally directed to children under the age required to consent to online services in their jurisdiction. If we learn that personal information was collected inappropriately, we will take reasonable steps to address it.</p></section>
        <section className={styles.section}><h2>10. Changes to this policy</h2><p>We may update this policy as the platform changes. The date shown above indicates the latest published version. Material changes may also be communicated through the service when appropriate.</p></section>
        <section className={styles.section} id="cookies"><h2>11. Cookies</h2><p>A cookie is a small note a site keeps in your browser.</p><ul><li>Needed, always on: they keep you signed in, remember that you have an account here, remember light or dark, remember that you left your email for the free packs, and remember your answer about cookies.</li><li>Measuring and advertising, only if you press Accept: Google Analytics shows us which pages people use. Google Ads and the Meta pixel show us which of our ads brought someone here, and can be used to show our ads to people who visited. Google and Meta receive the page you opened, your device and browser type, your IP address, and events such as signing up or buying with the price. We never send them your name, your email or your card.</li></ul><p>Before you answer, or if you say no, nothing from Google Analytics, Google Ads or Meta is loaded. We keep your answer for 180 days, then ask again. You can change it here at any time. Google explains <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">how it uses this information</a>, and Meta has its own <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener">privacy policy</a>.</p><p>If you are signed in to Google, Google can show its own small box to continue with your Google account. It is Google&apos;s, it is there to sign in, not to measure, and you can close it.</p><p>We also count visits ourselves without cookies, using a scrambled code that changes every day.</p><ChangeCookies/></section>
      </div>
      <aside className={styles.aside}><strong>Privacy contact</strong><p>Questions about this policy or information associated with you can be sent directly to GOLIDE.</p><a href="mailto:legal@golidee.com">legal@golidee.com</a></aside>
    </section>
    <Footer/>
  </main>
}
