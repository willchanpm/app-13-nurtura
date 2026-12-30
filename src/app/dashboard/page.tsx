"use client";
import { useState } from "react";
import Link from "next/link";
import DemoPlan, { CareHeader, addEntry } from "../components/DemoPlan";
import AddVisitModal from "../components/AddVisitModal";
import AddTaskModal from "../components/AddTaskModal";
import AddFamilyModal from "../components/AddFamilyModal";
import styles from "./page.module.css";
export default function Dashboard() {
  const [modal, open] = useState("");
  const close = () => open("");
  return (
    <main className={styles.container}>
      <CareHeader />
      <section className={styles.banner}>
        <small>Family dashboard</small>
        <h1>Care, together.</h1>
        <p>Plan visits and share tasks with your carers.</p>
        <div>
          <button onClick={() => open("visit")}>Add Visit</button>
          <button onClick={() => open("task")}>Add Task</button>
        </div>
      </section>
      <p className={styles.note}>
        Demo · Use fictional details. Switch roles above to see changes in this
        tab. <Link href="/choose-role">Get Started</Link>
      </p>
      <div className={styles.columns}>
        <DemoPlan />
        <aside className={styles.people}>
          <h2>Family members</h2>
          {["Margaret", "Robert"].map((name, i) => (
            <Link key={name} href={"/care/" + (i ? "dad" : "mum")}>
              <b>{name[0]}</b>
              <span>
                {name} Wilson<small>View care profile</small>
              </span>
              ›
            </Link>
          ))}
          <button onClick={() => open("family")}>Add Family Member</button>
        </aside>
      </div>
      <AddVisitModal
        isOpen={modal === "visit"}
        onClose={close}
        onAddVisit={(v) =>
          addEntry({
            kind: "Visit",
            date: v.date,
            time: v.time,
            title: v.notes || "Care visit",
            detail: v.carer,
          })
        }
      />
      <AddTaskModal
        isOpen={modal === "task"}
        onClose={close}
        onAddTask={(t) =>
          addEntry({
            kind: "Task",
            date: t.dueDate,
            title: t.task,
            detail: t.assignedTo,
          })
        }
      />
      <AddFamilyModal
        isOpen={modal === "family"}
        onClose={close}
        onAddFamily={(f) =>
          addEntry({
            kind: "Family",
            title: f.name,
            detail: f.relationship + " · " + f.age,
          })
        }
      />
    </main>
  );
}
