"use client";

import { useEffect, useState } from "react";
import { StillEnvelope } from "@/components/greeting/artwork";
import { companySlug, MAX_LENGTH, readCompany } from "@/lib/greeting";
import styles from "./link-sender.module.css";

/** One company name per line in, one card link per company out. */
export function LinkSender() {
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const lines = text.split("\n").map((line) => line.trim().slice(0, MAX_LENGTH.to).trim());
  const companies = [...new Set(lines.filter(Boolean))].map((name) => {
    const path = `/${companySlug(name)}`;
    return { name, path, label: `/${decodeURIComponent(path.slice(1))}` };
  });
  const latest = companies.at(-1);

  async function copy(content: string, done: string) {
    try {
      await navigator.clipboard.writeText(content);
      setNotice(done);
    } catch {
      setNotice("This browser blocked copying. Open the card and copy its address.");
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.envelope} aria-hidden="true">
        <StillEnvelope to={latest ? readCompany(companySlug(latest.name)) : "Company name"} />
      </div>

      <div className={styles.sheet}>
        <h1>Who is the card for?</h1>
        <label htmlFor="companies">Company name</label>
        <textarea
          id="companies"
          rows={3}
          value={text}
          autoComplete="off"
          spellCheck={false}
          aria-describedby="companies-help"
          onChange={(e) => setText(e.target.value)}
        />
        <p id="companies-help" className={styles.help}>
          For several companies, put each name on its own line.
        </p>

        {companies.length > 0 && (
          <ul className={styles.links}>
            {companies.map(({ name, path, label }) => (
              <li key={path}>
                <div className={styles.link}>
                  <strong>{name}</strong>
                  <a href={path} target="_blank" rel="noreferrer" aria-label={`Open the card for ${name}`}>
                    {label}
                  </a>
                </div>
                <button
                  type="button"
                  aria-label={`Copy link for ${name}`}
                  onClick={() => copy(location.origin + path, `Link for ${name} copied`)}
                >
                  Copy link
                </button>
              </li>
            ))}
          </ul>
        )}
        {companies.length > 1 && (
          <button
            type="button"
            className={styles.all}
            onClick={() =>
              copy(
                companies.map(({ name, path }) => `${name}\t${location.origin}${path}`).join("\n"),
                `${companies.length} links copied`,
              )
            }
          >
            Copy all links
          </button>
        )}
      </div>

      <div className={styles.toast} role="status">
        {notice && <p>{notice}</p>}
      </div>
    </main>
  );
}
