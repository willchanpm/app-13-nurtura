import Link from "next/link";
import styles from "./page.module.css";
export default function LoginPage() {
  return (
    <main className={styles.card}>
      <Link href="/">← Nurtura</Link>
      <h1>Explore the care plan</h1>
      <p>Choose a demo view. Changes stay on this device.</p>
      <Link href="/dashboard">Family dashboard →</Link>
      <Link href="/dashboard-carer">Carer dashboard →</Link>
      <Link href="/choose-role">Try setting up a profile</Link>
    </main>
  );
}
