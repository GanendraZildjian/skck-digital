"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });

    setLoading(false);
    if (error) {
      setIsError(true);
      return setMessage(error.message);
    }
    if (data.session) router.push("/dashboard");
    else {
      setIsError(false);
      setMessage("Pendaftaran berhasil. Cek email untuk konfirmasi.");
    }
  }

  return (
    <div className="wrap narrow auth">
      <div className="card top">
        <h1>Daftar akun</h1>
        <p className="sub" style={{ marginBottom: 20 }}>
          Buat akun untuk mulai mengajukan SKCK. Gunakan data dummy.
        </p>
        <form onSubmit={handleSubmit} className="stack">
          <div className="field">
            <label className="label" htmlFor="name">Nama lengkap</label>
            <input id="name" className="input" autoComplete="name"
              value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </div>
          <div className="field">
            <label className="label" htmlFor="email">Email</label>
            <input id="email" className="input" type="email" autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label className="label" htmlFor="password">Kata sandi</label>
            <input id="password" className="input" type="password" autoComplete="new-password"
              value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
            <span className="hint">Minimal 6 karakter.</span>
          </div>
          {message && (
            <p className={`alert ${isError ? "err" : "ok"}`} role="alert" style={{ margin: 0 }}>
              {message}
            </p>
          )}
          <button disabled={loading} className="btn full">
            {loading ? "Memproses..." : "Daftar"}
          </button>
        </form>
        <p className="foot">
          Sudah punya akun? <Link href="/login">Masuk</Link>
        </p>
      </div>
    </div>
  );
}
