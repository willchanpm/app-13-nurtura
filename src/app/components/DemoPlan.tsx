"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "../dashboard/page.module.css";

type Entry = {
  id: string;
  kind: "Visit" | "Task" | "Family";
  title: string;
  detail: string;
  date?: string;
  time?: string;
  done?: boolean;
  by?: string;
};
const storageKey = "nurtura.demo.v1";
const samples: Entry[] = [
  {
    id: "morning",
    kind: "Visit",
    title: "Breakfast with Margaret",
    detail: "Sarah",
    time: "09:00",
  },
  {
    id: "afternoon",
    kind: "Visit",
    title: "Robert’s afternoon check-in",
    detail: "Michael",
    time: "14:00",
  },
  {
    id: "evening",
    kind: "Visit",
    title: "Dinner with Margaret",
    detail: "Emma",
    time: "18:00",
  },
];
function read(): Entry[] {
  const raw = sessionStorage.getItem(storageKey);
  return raw ? JSON.parse(raw) : samples;
}
function update(entries: Entry[]) {
  sessionStorage.setItem(storageKey, JSON.stringify(entries));
  window.dispatchEvent(new Event(storageKey));
}
export function addEntry(entry: Omit<Entry, "id">) {
  update([...read(), { ...entry, id: crypto.randomUUID() }]);
}
export function CareHeader({ carer = false }: { carer?: boolean }) {
  return (
    <header className={styles.nav}>
      <Link className={styles.brand} href="/">
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="#14685f"
          aria-hidden="true"
        >
          <path d="M15 30C4 27 1 21 2 13Q18 14 15 30M17 23Q12 4 30 2Q32 17 17 23" />
        </svg>
        Nurtura
      </Link>
      <nav aria-label="Demo role">
        <Link aria-current={!carer ? "page" : undefined} href="/dashboard">
          Family
        </Link>
        <Link aria-current={carer ? "page" : undefined} href="/dashboard-carer">
          Carer
        </Link>
      </nav>
      <Link href="/login">Log in</Link>
    </header>
  );
}
export default function DemoPlan({ carer = false }: { carer?: boolean }) {
  const [entries, setEntries] = useState(samples);
  useEffect(() => {
    const refresh = () => setEntries(read());
    refresh();
    window.addEventListener(storageKey, refresh);
    return () => window.removeEventListener(storageKey, refresh);
  }, []);
  const tasks = entries
    .filter((e) => e.kind !== "Family")
    .sort(
      (a, b) =>
        Number(!!a.done) - Number(!!b.done) ||
        Number(a.kind !== "Task") - Number(b.kind !== "Task") ||
        Number(!a.date) - Number(!b.date) ||
        ((a.date || "") + " " + (a.time || "")).localeCompare(
          (b.date || "") + " " + (b.time || ""),
        ),
    );
  const people = entries.filter((e) => e.kind === "Family");
  const [remove, ask] = useState("");
  return (
    <section className={styles.plan}>
      <div className={styles.row}>
        <h2>Shared care plan</h2>
        <span role="status">
          {tasks.filter((t) => t.done).length} of {tasks.length} done
        </span>
      </div>
      {[...tasks, ...people].map((entry) => (
        <div key={entry.id} className={styles.item}>
          <div className={styles.when}>
            {entry.time || entry.kind}
            <small>
              {entry.date
                ? new Date(entry.date + "T12:00").toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : entry.time
                  ? "Today"
                  : ""}
            </small>
          </div>
          <div className={styles.detail}>
            <strong>{entry.title}</strong>
            <p>{entry.detail}</p>
            {!samples.some((s) => s.id === entry.id) &&
              (remove === entry.id ? (
                <>
                  <button
                    onClick={() => {
                      update(read().filter((e) => e.id !== entry.id));
                      ask("");
                    }}
                  >
                    Confirm removal
                  </button>
                  <button onClick={() => ask("")}>Cancel</button>
                </>
              ) : (
                <button onClick={() => ask(entry.id)}>Remove</button>
              ))}
          </div>
          {entry.kind !== "Family" && (
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={!!entry.done}
                aria-label={"Completed · " + entry.title}
                onChange={() =>
                  update(
                    read().map((e) =>
                      e.id === entry.id
                        ? {
                            ...e,
                            done: !e.done,
                            by: carer ? "carer" : "family",
                          }
                        : e,
                    ),
                  )
                }
              />
              <span>
                {entry.done ? "Done by " + (entry.by || "team") : "Mark done"}
              </span>
            </label>
          )}
        </div>
      ))}
    </section>
  );
}
