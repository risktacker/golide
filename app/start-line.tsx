"use client";

import { useEffect, useState } from "react";
import { signedIn } from "./start-free";

/** One line under the search on the front page; gone once they are signed in. */
export default function StartLine() {
  const [member, setMember] = useState(false);
  useEffect(() => { let on = true; void signedIn().then((yes) => { if (on) setMember(yes); }); return () => { on = false; }; }, []);
  return member ? null : <><a href="/login?new=1&returnTo=%2F">Start free</a> to open every tool, guide and workflow. No card.</>;
}
