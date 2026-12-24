import ClipPlayer from "./clip-player";
import { SOURCE, type Clip } from "./clips";
import s from "./clips.module.css";

export default function ClipRow({ clips, titles = true }: { clips: Clip[]; titles?: boolean }) {
  return <><div className={s.row}>{clips.map((c) => <figure key={c.id}><ClipPlayer id={c.id} title={c.title} />{titles && <figcaption>{c.title}</figcaption>}</figure>)}</div>
    <p className={s.credit}>Cut from videos by <a href={SOURCE.url} target="_blank" rel="noopener">{SOURCE.name}</a>, who has no part in GOLIDE.</p></>;
}
