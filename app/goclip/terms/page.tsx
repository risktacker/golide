import type { Metadata } from "next";
import { Footer, Header } from "../../shared";
import styles from "../../legal.module.css";

export const metadata: Metadata = {
  title: "GoClip Terms", description: "The rules for using GoClip: which videos you may clip, minutes, refunds and how long files are kept.",
  alternates: { canonical: "/goclip/terms" },
};

const PARTS: [string, string[]][] = [
  ["1. Your right to the video", ["Only clip videos you own or have permission to use, for example footage a clipping campaign gives you. You are responsible for what you upload and for what you publish.", "Do not use GoClip to put false words in someone's mouth, to pretend to be someone, to harass a person, or for sexual content, content that harms children, or anything illegal."]],
  ["2. Reporting a video", ["If a clip made with GoClip uses your work without permission, write to legal@golidee.com with a link to your original and to the clip. We remove it from GoClip and close accounts that keep doing it."]],
  ["3. The edits", ["Edits are made by AI. It can make mistakes: watch every clip before you post it. Web pages, pictures and logos shown in an edit belong to their owners and are there to comment on what is said.", "The clips are yours to use. We claim no rights over your footage or your clips, and we do not use them to train AI models."]],
  ["4. Minutes", ["Minutes are taken when a video is clipped, one per started minute, whatever the number of clips. When you pick a part of a long video, only that part counts. When our side fails, they come back by themselves.", "Minutes of a paid month stay one more month. Extra minutes do not expire while GoClip runs. Free minutes are given once, to a limited number of people, and last 30 days."]],
  ["5. Paying, cancelling, refunds", ["Payment is handled by Whop. Plans renew every 30 days until you cancel. If something does not work as described, write within 7 days of paying and we refund you."]],
  ["6. Your files", ["Videos and clips are deleted 3 days after they are made. You can delete everything yourself in the app. To do the work, your video is processed by the companies we rent machines and AI from (Cloudflare). We do not sell your data."]],
  ["7. Your social accounts", ["You can connect one YouTube, one Instagram and one TikTok account on a paid plan. GoClip posts only the clips you choose, when you press Post. Each platform's own rules apply to what you publish; for YouTube those are the YouTube Terms of Service (youtube.com/t/terms).", "You can disconnect an account at any time in GoClip. How we handle this data is in our privacy policy, section 8."]],
  ["8. Limits", ["We may pause an account that breaks these terms or that overloads the service. We do not promise views, income or that a campaign accepts a clip."]],
];

export default function GoClipTerms() {
  return <main className={styles.page}><Header />
    <section className={styles.hero}><div className="shell"><p className={styles.kicker}>GOCLIP</p><h1>GoClip Terms</h1>
      <p>These come on top of GOLIDE&apos;s <a href="/terms">Terms of Use</a>.</p><span className={styles.updated}>Last updated · December 23, 2026</span></div></section>
    <section className={"shell " + styles.content}><div className={styles.copy}>
      {PARTS.map(([title, texts]) => <section key={title} className={styles.section}><h2>{title}</h2>{texts.map((t) => <p key={t}>{t}</p>)}</section>)}
    </div><aside className={styles.aside}><strong>Questions?</strong><p>Write to us about GoClip, a payment or a clip.</p><a href="mailto:support@golidee.com">support@golidee.com</a></aside></section>
    <Footer /></main>;
}
