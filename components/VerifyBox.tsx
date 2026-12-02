"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function VerifyBox() {
  const router = useRouter();
  const [code, setCode] = useState("");

  function go(e: React.FormEvent) {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (c) router.push(`/verify/${encodeURIComponent(c)}`);
  }

  return (
    <form onSubmit={go} className="stack">
      <div className="field">
        <label className="label" htmlFor="vcode">Kode verifikasi</label>
        <div className="row">
          <input id="vcode" className="input mono" placeholder="Contoh: A1B2C3D4E5F6"
            value={code} onChange={(e) => setCode(e.target.value)} required />
          <button className="btn">Periksa</button>
        </div>
        <span className="hint">Kode tertera di bagian bawah sertifikat, di samping QR.</span>
      </div>
    </form>
  );
}
