"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);
    if (error) return setMessage(error.message);
    router.push("/dashboard");
  }

  return (
    <div className="wrap narrow auth">
      <div className="card top">
        <h1>Masuk</h1>
        <p className="sub" style={{ marginBottom: 20 }}>
          Masuk untuk mengajukan atau memantau permohonan SKCK Anda.
        </p>
        <form onSubmit={handleSubmit} className="stack">
          <div className="field">
            <label className="label" htmlFor="email">Email</label>
            <input id="email" className="input" type="email" autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label className="label" htmlFor="password">Kata sandi</label>
            <input id="password" className="input" type="password" autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {message && <p className="alert err" role="alert" style={{ margin: 0 }}>{message}</p>}
          <button disabled={loading} className="btn full">
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>
        <p className="foot">
          Belum punya akun? <Link href="/register">Daftar</Link>
        </p>
      </div>
    </div>
  );
}
