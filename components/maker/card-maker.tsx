"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { GreetingCard, type GreetingCardHandle } from "@/components/greeting/greeting-card";
import { greetingPath, greetingQuery, MAX_LENGTH, WISHES, type Greeting } from "@/lib/greeting";
import styles from "./card-maker.module.css";

type Notice = { text: string; link?: string };

/** Writes a card, shows it as you type and copies the link that opens it. */
export function CardMaker({ initial }: { initial: Greeting }) {
  const card = useRef<GreetingCardHandle>(null);
  const fromField = useRef<HTMLInputElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const [greeting, setGreeting] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [missingFrom, setMissingFrom] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  // The address holds the draft, so a reload or a bookmark keeps it. It waits
  // for a pause in typing, because Safari limits how often it may change.
  useEffect(() => {
    const timer = setTimeout(() => {
      const url = `/make${greetingQuery(greeting)}`;
      if (url !== location.pathname + location.search) history.replaceState(null, "", url);
    }, 400);
    return () => clearTimeout(timer);
  }, [greeting]);

  useEffect(() => {
    if (!notice || notice.link) return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  // After the panel is on the page, because a hidden field can't take focus.
  useEffect(() => {
    if (editing && missingFrom) fromField.current?.focus();
  }, [editing, missingFrom]);

  function change(words: Partial<Greeting>) {
    setGreeting((current) => ({ ...current, ...words }));
    setNotice(null);
    if (words.from?.trim()) setMissingFrom(false);
  }

  function edit() {
    if (!editing) card.current?.show();
    setEditing(!editing);
  }

  function close(event?: FormEvent) {
    event?.preventDefault();
    setEditing(false);
    editButton.current?.focus();
  }

  function replay() {
    setEditing(false);
    setNotice(null);
    card.current?.seal();
  }

  async function copy() {
    if (!greeting.from.trim()) {
      card.current?.show();
      setEditing(true);
      setMissingFrom(true);
      fromField.current?.focus();
      return;
    }
    const link = location.origin + greetingPath(greeting);
    try {
      await navigator.clipboard.writeText(link);
      setNotice({ text: "Card link copied" });
    } catch {
      setNotice({ text: "This browser blocked copying. Select the link and copy it.", link });
    }
  }

  return (
    <div className={styles.maker} data-editing={editing || undefined}>
      <GreetingCard ref={card} greeting={greeting} />

      <form id="card-words" className={styles.panel} hidden={!editing} onSubmit={close} aria-label="Card text">
        <label>
          Partner company
          <input
            value={greeting.to}
            maxLength={MAX_LENGTH.to}
            autoComplete="off"
            aria-describedby="to-help"
            onChange={(e) => change({ to: e.target.value })}
          />
          <small id="to-help">Leave this empty to greet all your partners with one card.</small>
        </label>
        <label>
          Your company
          <input
            ref={fromField}
            value={greeting.from}
            maxLength={MAX_LENGTH.from}
            autoComplete="organization"
            aria-invalid={missingFrom || undefined}
            aria-describedby={missingFrom ? "from-error" : undefined}
            onChange={(e) => change({ from: e.target.value })}
          />
          {missingFrom && (
            <small id="from-error" className={styles.error}>
              Add your company name, then copy the link.
            </small>
          )}
        </label>
        <label>
          Signed by (optional)
          <input
            value={greeting.sign}
            maxLength={MAX_LENGTH.sign}
            autoComplete="off"
            placeholder="Name and title"
            onChange={(e) => change({ sign: e.target.value })}
          />
        </label>
        <label>
          Message
          <textarea
            rows={6}
            value={greeting.wish}
            maxLength={MAX_LENGTH.wish}
            onChange={(e) => change({ wish: e.target.value })}
          />
        </label>
        <div className={styles.wishes} role="group" aria-label="Ready-made messages">
          {Object.entries(WISHES).map(([name, wish]) => (
            <button key={name} type="button" aria-pressed={greeting.wish === wish} onClick={() => change({ wish })}>
              {name}
            </button>
          ))}
        </div>
        <div className={styles.actions}>
          <button type="submit">Close</button>
        </div>
      </form>

      <div className={styles.dock}>
        <div className={styles.toast} role="status">
          {notice && (
            <div className={styles.notice}>
              {notice.text}
              {notice.link && (
                <input readOnly value={notice.link} aria-label="Card link" onFocus={(e) => e.target.select()} />
              )}
            </div>
          )}
        </div>
        <div className={styles.bar}>
          <button ref={editButton} type="button" aria-expanded={editing} aria-controls="card-words" onClick={edit}>
            Edit text
          </button>
          <button type="button" onClick={replay}>
            Replay
          </button>
          <button type="button" className={styles.primary} onClick={copy}>
            Copy card link
          </button>
        </div>
      </div>
    </div>
  );
}
