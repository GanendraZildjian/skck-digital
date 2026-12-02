"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Result = {
  certificate_no: string;
  holder_masked: string;
  issued_at: string;
  expires_at: string;
  is_expired: boolean;
};

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

function VerifyContent() {
  const { code } = useParams<{ code: string }>();
  const [result, setResult] = useState<Result | null>(null);
  const [state, setState] = useState<"loading" | "found" | "notfound" | "error">("loading");

  useEffect(() => {
    async function check() {
      const { data, error } = await supabase.rpc("verify_certificate", {
        code: decodeURIComponent(code),
      });
      if (error) return setState("error");
      if (!data || data.length === 0) return setState("notfound");
      setResult(data[0]);
      setState("found");
    }
    check();
  }, [code]);

  return (
    <div className="wrap narrow auth">
      <h1 style={{ marginBottom: 18 }}>Hasil verifikasi</h1>

      {state === "loading" && <p>Memeriksa...</p>}
      {state === "error" && <p className="alert err" role="alert">Terjadi kesalahan. Coba lagi nanti.</p>}

      {state === "notfound" && (
        <div className="card result bad">
          <h3>Tidak ditemukan</h3>
          <p style={{ margin: 0 }}>Kode tidak terdaftar. Periksa kembali kode pada sertifikat.</p>
        </div>
      )}

      {state === "found" && result && (
        <div className={`card result ${result.is_expired ? "warn" : "ok"}`}>
          <h3 style={{ marginBottom: 14 }}>
            {result.is_expired ? "Terdaftar, tetapi sudah kedaluwarsa" : "Sertifikat terdaftar dan masih berlaku"}
          </h3>
          <dl className="kv">
            <dt>Nomor</dt><dd>{result.certificate_no}</dd>
            <dt>Pemegang</dt><dd>{result.holder_masked}</dd>
            <dt>Diterbitkan</dt><dd>{fmt(result.issued_at)}</dd>
            <dt>Berlaku s.d.</dt><dd>{fmt(result.expires_at)}</dd>
          </dl>
        </div>
      )}

      <p className="hint" style={{ marginTop: 16 }}>
        Prototipe dengan data dummy. Bukan layanan resmi Polri.
      </p>
      <Link href="/verify">Cek kode lain</Link>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="wrap narrow auth">Memeriksa...</div>}>
      <VerifyContent />
    </Suspense>
  );
}