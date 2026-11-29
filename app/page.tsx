import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Vulnerable vs Secure Login</h1>
      <p className="mute">Intro to Cyber Security (Lab) project. Run on your own machine only, with dummy data.</p>
      <section>
        <p><Link href="/vulnerable"><b>v1 Vulnerable version</b></Link>: SQL injection, stored XSS, plain-text passwords.</p>
        <p><Link href="/secure"><b>v2 Secure version</b></Link>: parameterized queries, validation, output encoding, salted hashes, rate limit.</p>
      </section>
    </main>
  );
}
