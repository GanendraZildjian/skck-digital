"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Application = {
  id: string;
  purpose: string;
  status: string;
  created_at: string;
  rejection_reason: string | null;
  certificate_no: string | null;
  expires_at: string | null;
};

const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  submitted: "Menunggu verifikasi",
  verified: "Terverifikasi",
  paid: "Sudah dibayar",
  issued: "SKCK terbit",
  rejected: "Ditolak",
};

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

export default function DashboardPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [apps, setApps] = useState<Application[]>([]);
  const [isStaff, setIsStaff] = useState(false);
  const [ready, setReady] = useState(false);
  const [payingId, setPayingId] = useState("");
  const [msg, setMsg] = useState("");

  const loadApps = useCallback(async (uid: string) => {
    const { data, error } = await supabase
      .from("skck_applications")
      .select("id, purpose, status, created_at, rejection_reason, certificate_no, expires_at")
      .eq("user_id", uid) // petugas bisa melihat semua, tapi di sini hanya milik sendiri
      .order("created_at", { ascending: false });
    if (error) setMsg(error.message);
    setApps(data ?? []);
  }, []);

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.replace("/login");
      setUserId(user.id);

      const { data: profile } = await supabase
        .from("profiles").select("full_name").eq("id", user.id).single();
      setName(profile?.full_name ?? user.email ?? "");

      const { data: staff } = await supabase
        .from("staff").select("user_id").eq("user_id", user.id).maybeSingle();
      setIsStaff(!!staff);

      await loadApps(user.id);
      setReady(true);
    }
    init();
  }, [router, loadApps]);

  // Status otomatis ter-update tanpa refresh
  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel("my-applications")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "skck_applications", filter: `user_id=eq.${userId}` },
        () => loadApps(userId)
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [userId, loadApps]);

  async function pay(id: string) {
    setPayingId(id);
    setMsg("");
    const { error } = await supabase.rpc("pay_application", { app_id: id });
    setPayingId("");
    if (error) return setMsg(error.message);
    await loadApps(userId);
  }

  if (!ready) return <div className="wrap mid pad">Memuat...</div>;

  return (
    <div className="wrap mid pad">
      <div className="page-head">
        <div>
          <h1>Halo, {name}</h1>
          <p className="sub">Pantau status permohonan SKCK Anda di sini.</p>
        </div>
        <div className="actions">
          {isStaff && <Link href="/admin" className="btn ghost">Panel petugas</Link>}
          <Link href="/apply" className="btn">+ Ajukan SKCK</Link>
        </div>
      </div>

      {msg && <p className="alert err" role="alert">{msg}</p>}

      {apps.length === 0 ? (
        <div className="card empty">
          <h3>Belum ada permohonan</h3>
          <p>Mulai dengan mengajukan SKCK pertama Anda.</p>
          <Link href="/apply" className="btn">Ajukan SKCK</Link>
        </div>
      ) : (
        <div>
          {apps.map((a) => (
            <article key={a.id} className="app-item">
              <h3>{a.purpose}</h3>
              <div className="meta">
                <span className={`badge ${a.status}`}>{STATUS_LABEL[a.status] ?? a.status}</span>
                <span>Diajukan {fmt(a.created_at)}</span>
              </div>

              {a.status === "rejected" && a.rejection_reason && (
                <div className="callout err">
                  <span>Alasan penolakan: {a.rejection_reason}</span>
                </div>
              )}

              {a.status === "verified" && (
                <div className="callout">
                  <span>Berkas sudah diverifikasi. Biaya Rp30.000 (pembayaran simulasi).</span>
                  <button onClick={() => pay(a.id)} disabled={payingId === a.id} className="btn sm">
                    {payingId === a.id ? "Memproses..." : "Bayar Rp30.000"}
                  </button>
                </div>
              )}

              {a.status === "issued" && (
                <div className="callout ok">
                  <span>
                    No. {a.certificate_no}
                    {a.expires_at && <> · berlaku s.d. {fmt(a.expires_at)}</>}
                  </span>
                  <Link href={`/certificate/${a.id}`} className="btn sm ok">Lihat / Cetak</Link>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
