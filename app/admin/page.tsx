"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type App = {
  id: string;
  full_name: string | null;
  nik: string | null;
  phone: string | null;
  purpose: string;
  address: string;
  ktp_path: string | null;
  photo_path: string | null;
  created_at: string;
};

export default function AdminPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [notStaff, setNotStaff] = useState(false);
  const [queue, setQueue] = useState<App[]>([]);
  const [selected, setSelected] = useState<App | null>(null);
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  const loadQueue = useCallback(async () => {
    const { data, error } = await supabase
      .from("skck_applications")
      .select("id, full_name, nik, phone, purpose, address, ktp_path, photo_path, created_at")
      .eq("status", "submitted")
      .order("created_at", { ascending: true }); // yang paling lama antre di atas
    if (error) setMsg(error.message);
    setQueue(data ?? []);
  }, []);

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.replace("/login");

      // Hanya petugas yang bisa melihat barisnya sendiri di tabel staff
      const { data: staff } = await supabase
        .from("staff").select("user_id").eq("user_id", user.id).maybeSingle();
      if (!staff) {
        setEmail(user.email ?? "");
        setNotStaff(true);
        setReady(true);
        return;
      }

      setUserId(user.id);
      await loadQueue();
      setReady(true);
    }
    init();
  }, [router, loadQueue]);

  // Dokumen dibuka lewat link sementara (berlaku 60 detik)
  async function openDoc(path: string | null) {
    if (!path) return;
    const w = window.open("", "_blank");
    const { data, error } = await supabase.storage
      .from("documents").createSignedUrl(path, 60);
    if (error || !data) {
      w?.close();
      return setMsg("Gagal membuka dokumen: " + (error?.message ?? "tidak diketahui"));
    }
    if (w) {
      w.opener = null;
      w.location.href = data.signedUrl;
    } else {
      setMsg("Pop-up diblokir browser. Izinkan pop-up untuk situs ini.");
    }
  }

  async function decide(approve: boolean) {
    if (!selected) return;
    if (!approve && reason.trim().length < 5) {
      return setMsg("Alasan penolakan wajib diisi (minimal 5 karakter).");
    }
    setBusy(true);
    setMsg("");

    const { data, error } = await supabase
      .from("skck_applications")
      .update({
        status: approve ? "verified" : "rejected",
        rejection_reason: approve ? null : reason.trim(),
        reviewed_by: userId,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", selected.id)
      .select("id");

    setBusy(false);
    if (error) return setMsg(error.message);
    if (!data || data.length === 0) {
      return setMsg("Gagal: permohonan sudah diproses atau Anda tidak punya akses.");
    }
    setSelected(null);
    setReason("");
    await loadQueue();
  }

  if (!ready) return <div className="wrap pad">Memuat...</div>;

  if (notStaff)
    return (
      <div className="wrap mid pad">
        <div className="card top">
          <h1 style={{ marginBottom: 10 }}>Akses petugas diperlukan</h1>
          <p>
            Akun <strong>{email}</strong> belum terdaftar sebagai petugas, jadi halaman
            ini tidak bisa dibuka.
          </p>
          <p className="hint">
            Pastikan Anda masuk dengan akun petugas dan akun itu sudah dimasukkan ke
            tabel <code>staff</code> (lihat <code>supabase/04_jadikan_petugas.sql</code>).
          </p>
          <Link href="/dashboard" className="btn">Ke dashboard</Link>
        </div>
      </div>
    );

  return (
    <div className="wrap pad">
      <div className="page-head">
        <div>
          <h1>Antrean verifikasi</h1>
          <p className="sub">Periksa berkas pemohon, lalu setujui atau tolak.</p>
        </div>
        <Link href="/dashboard" className="btn ghost">Dashboard</Link>
      </div>

      {msg && <p className="alert err" role="alert">{msg}</p>}

      <div className="split">
        {/* Daftar antrean */}
        <section>
          <h3 style={{ marginBottom: 10 }}>Menunggu ({queue.length})</h3>
          {queue.length === 0 ? (
            <div className="card empty"><p style={{ margin: 0 }}>Tidak ada permohonan yang menunggu.</p></div>
          ) : (
            <div>
              {queue.map((a) => (
                <button key={a.id}
                  onClick={() => { setSelected(a); setReason(""); setMsg(""); }}
                  className={`q-item ${selected?.id === a.id ? "active" : ""}`}>
                  <strong>{a.full_name ?? "(tanpa nama)"}</strong>
                  <small>{a.purpose} · {new Date(a.created_at).toLocaleDateString("id-ID")}</small>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Detail & keputusan */}
        <section>
          <h3 style={{ marginBottom: 10 }}>Detail permohonan</h3>
          {!selected ? (
            <div className="card empty"><p style={{ margin: 0 }}>Pilih permohonan di daftar untuk melihat detailnya.</p></div>
          ) : (
            <div className="card top stack">
              <dl className="kv">
                <dt>Nama</dt><dd>{selected.full_name ?? "-"}</dd>
                <dt>NIK</dt><dd>{selected.nik ?? "-"}</dd>
                <dt>No. HP</dt><dd>{selected.phone ?? "-"}</dd>
                <dt>Keperluan</dt><dd>{selected.purpose}</dd>
                <dt>Alamat</dt><dd>{selected.address}</dd>
              </dl>

              <div className="actions">
                <button onClick={() => openDoc(selected.ktp_path)} className="btn sm ghost">Lihat KTP</button>
                <button onClick={() => openDoc(selected.photo_path)} className="btn sm ghost">Lihat pas foto</button>
              </div>

              <div className="field">
                <label className="label" htmlFor="reason">Alasan penolakan</label>
                <textarea id="reason" className="input" rows={3} placeholder="Wajib diisi jika menolak"
                  value={reason} onChange={(e) => setReason(e.target.value)} />
              </div>

              <div className="row">
                <button onClick={() => decide(true)} disabled={busy} className="btn ok" style={{ flex: 1 }}>Setujui</button>
                <button onClick={() => decide(false)} disabled={busy} className="btn danger" style={{ flex: 1 }}>Tolak</button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
