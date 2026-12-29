"use client";
import { useState, useEffect } from "react";
import styles from "../dashboard/page.module.css";

type Entry = { id: string; kind: "Visit" | "Task" | "Family"; title: string; detail: string; done?: boolean };
const storageKey = "nurtura.demo.v1";

function read(): Entry[] {
  return JSON.parse(sessionStorage.getItem(storageKey) || "[]");
}

function update(entries: Entry[]) {
  sessionStorage.setItem(storageKey, JSON.stringify(entries));
  window.dispatchEvent(new Event(storageKey));
}

export function addEntry(entry: Omit<Entry, "id">) {
  update([...read(), { ...entry, id: crypto.randomUUID() }]);
}

export default function DemoPlan() {
  const [entries, setEntries] = useState<Entry[]>([]);
  useEffect(() => {
    const refresh = () => setEntries(read());
    refresh();
    window.addEventListener(storageKey, refresh);
    return () => window.removeEventListener(storageKey, refresh);
  }, []);

  return <section className={styles.section}>
    <h2 className={styles.sectionTitle}>Shared care plan</h2>
    <p>Demo only. Use fictional details. Changes stay in this tab.</p>
    <div className={styles.visitsList}>
      {entries.map(entry => (
        <div className={styles.visitEntry} key={entry.id}>
          <strong>{entry.kind} · {entry.title}</strong>
          <p>{entry.detail}</p>
          {entry.kind !== "Family" && <label>
            <input type="checkbox" checked={!!entry.done} onChange={() =>
              update(read().map(item => item.id === entry.id ? { ...item, done: !item.done } : item))}
            /> Completed
          </label>}
          <button type="button" className={styles.actionButton}
            onClick={() => update(read().filter(item => item.id !== entry.id))}>Remove</button>
        </div>
      ))}
    </div>
  </section>;
}
