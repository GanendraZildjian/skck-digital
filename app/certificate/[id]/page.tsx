"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";
import { supabase } from "@/lib/supabase";

type Cert = {
  id: string;
  full_name: string | null;
  nik: string | null;
  address: string;
  purpose: string;
  status: string;
  certificate_no: string | null;
  verify_code: string | null;
  issued_at: string | null;
  expires_at: string | null;
  payment_ref: string | null;
};

const fmt = (d: string | null) =>
  d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "-";

const maskNik = (n: string | null) =>
  n && n.length === 16 ? n.slice(0, 6) + "******" + n.slice(-4) : "-";

function CertificateContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [cert, setCert] = useState<Cert | null>(null);
  const [qr, setQr] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.replace("/login");

      const { data, error } = await supabase
        .from("skck_applications")
        .select("id, full_name, nik, address, purpose, status, certificate_no, verify_code, issued_at, expires_at, payment_ref")
        .eq("id", id)
        .maybeSingle();

      if (error) setError(error.message);
      else if (!data || data.status !== "issued" || !data.verify_code)
        setError("Sertifikat tidak ditemukan atau belum terbit.");
      else {
        setCert(data);
        const url = `${window.location.origin}/verify/${data.verify_code}`;
        setQr(await QRCode.toDataURL(url, { margin: 1, width: 240 }));
      }
      setReady(true);
    }
    load();
  }, [id, router]);

  if (!ready) return <div className="wrap mid pad">Memuat...</div>;

  if (error || !cert)
    return (
      <div className="wrap mid pad">
        <p className="alert err" role="alert">{error}</p>
        <Link href="/dashboard">← Kembali ke dashboard</Link>
      </div>
    );

  return (
    <div className="wrap mid pad">
      <div className="page-head no-print">
        <Link href="/dashboard">← Kembali</Link>
        <button onClick={() => window.print()} className="btn">Cetak / Simpan PDF</button>
      </div>

      <article className="paper">
        <div className="shield" aria-hidden="true">S</div>
        <p className="eyebrow">DOKUMEN CONTOH · PROTOTIPE</p>
        <h1>SURAT KETERANGAN CATATAN KEPOLISIAN</h1>
        <div className="rule" />
        <p className="no">Nomor: {cert.certificate_no}</p>

        <dl className="kv">
          <dt>Nama</dt><dd>{cert.full_name ?? "-"}</dd>
          <dt>NIK</dt><dd>{maskNik(cert.nik)}</dd>
          <dt>Alamat</dt><dd>{cert.address}</dd>
          <dt>Keperluan</dt><dd>{cert.purpose}</dd>
          <dt>Diterbitkan</dt><dd>{fmt(cert.issued_at)}</dd>
          <dt>Berlaku s.d.</dt><dd>{fmt(cert.expires_at)}</dd>
          <dt>Ref. bayar</dt><dd>{cert.payment_ref ?? "-"}</dd>
        </dl>

        <p style={{ marginTop: 22, fontSize: 15 }}>
          Berdasarkan data pada sistem prototipe ini, pemohon di atas dinyatakan telah
          menyelesaikan proses permohonan dan verifikasi.
        </p>

        <div className="foot">
          <small>
            Pindai QR untuk memverifikasi keaslian.<br />
            Kode: <span style={{ fontFamily: "ui-monospace, monospace" }}>{cert.verify_code}</span>
          </small>
          {qr && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qr} alt="QR verifikasi" width={112} height={112} />
          )}
        </div>

        <p className="disclaimer">
          Ini adalah proyek belajar dengan data dummy. Bukan dokumen resmi Polri dan tidak
          berlaku untuk keperluan apa pun.
        </p>
      </article>
    </div>
  );
}

export default function CertificatePage() {
  return (
    <Suspense fallback={<div className="wrap mid pad">Memuat...</div>}>
      <CertificateContent />
    </Suspense>
  );
}
