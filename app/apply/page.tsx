"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const PURPOSES = [
  "Melamar pekerjaan",
  "Pendaftaran CPNS / instansi",
  "Pendidikan / beasiswa",
  "Visa / keperluan ke luar negeri",
  "Keperluan lainnya",
];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED = ["image/jpeg", "image/png", "application/pdf"];

type Form = {
  fullName: string; nik: string; phone: string;
  purpose: string; address: string;
};

export default function ApplyPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [userId, setUserId] = useState("");
  const [form, setForm] = useState<Form>({
    fullName: "", nik: "", phone: "", purpose: PURPOSES[0], address: "",
  });
  const [ktp, setKtp] = useState<File | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Pastikan sudah login & isi nama dari profil
  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.replace("/login");
      setUserId(user.id);
      const { data: p } = await supabase
        .from("profiles").select("full_name").eq("id", user.id).single();
      if (p?.full_name) setForm((f) => ({ ...f, fullName: p.full_name }));
    }
    init();
  }, [router]);

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function validateStep1(): string {
    if (form.fullName.trim().length < 3) return "Nama lengkap minimal 3 karakter.";
    if (!/^\d{16}$/.test(form.nik)) return "NIK harus 16 digit angka.";
    if (!/^(08|\+628)\d{8,12}$/.test(form.phone)) return "Nomor HP tidak valid (contoh: 081234567890).";
    if (form.address.trim().length < 10) return "Alamat minimal 10 karakter.";
    return "";
  }

  function checkFile(f: File | null, label: string): string {
    if (!f) return `${label} wajib diunggah.`;
    if (!ALLOWED.includes(f.type)) return `${label}: format harus JPG, PNG, atau PDF.`;
    if (f.size > MAX_SIZE) return `${label}: ukuran maksimal 5 MB.`;
    return "";
  }

  function next() {
    setError("");
    const msg =
      step === 1 ? validateStep1()
      : step === 2 ? checkFile(ktp, "Foto KTP") || checkFile(photo, "Pas foto")
      : "";
    if (msg) return setError(msg);
    setStep(step + 1);
  }

  async function submit() {
    setError("");
    setLoading(true);
    try {
      // 1) Buat permohonan (draft)
      const { data: app, error: e1 } = await supabase
        .from("skck_applications")
        .insert({
          user_id: userId,
          purpose: form.purpose,
          address: form.address,
          full_name: form.fullName,
          nik: form.nik,
          phone: form.phone,
          status: "draft",
        })
        .select("id")
        .single();
      if (e1 || !app) throw new Error(e1?.message ?? "Gagal membuat permohonan.");

      // 2) Upload dokumen ke folder milik sendiri
      const ext = (f: File) => f.name.split(".").pop()?.toLowerCase() ?? "bin";
      const ktpPath = `${userId}/${app.id}/ktp.${ext(ktp!)}`;
      const photoPath = `${userId}/${app.id}/photo.${ext(photo!)}`;

      const up1 = await supabase.storage.from("documents").upload(ktpPath, ktp!);
      if (up1.error) throw new Error("Upload KTP gagal: " + up1.error.message);
      const up2 = await supabase.storage.from("documents").upload(photoPath, photo!);
      if (up2.error) throw new Error("Upload pas foto gagal: " + up2.error.message);

      // 3) Simpan path dokumen & ubah status menjadi submitted
      const { error: e3 } = await supabase
        .from("skck_applications")
        .update({ ktp_path: ktpPath, photo_path: photoPath, status: "submitted" })
        .eq("id", app.id);
      if (e3) throw new Error(e3.message);

      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      setLoading(false);
    }
  }

  const steps = ["Data diri", "Dokumen", "Konfirmasi"];

  return (
    <div className="wrap mid pad">
      <Link href="/dashboard">← Kembali ke dashboard</Link>
      <h1 style={{ margin: "10px 0 20px" }}>Ajukan SKCK</h1>

      <ol className="stepper" aria-label="Langkah pengajuan">
        {steps.map((s, i) => (
          <li key={s} className={step === i + 1 ? "active" : step > i + 1 ? "done" : ""}
            aria-current={step === i + 1 ? "step" : undefined}>
            {step > i + 1 ? "✓ " : `${i + 1}. `}{s}
          </li>
        ))}
      </ol>

      <div className="card">
        {step === 1 && (
          <div className="stack">
            <div className="field">
              <label className="label" htmlFor="fullName">Nama lengkap (sesuai KTP)</label>
              <input id="fullName" className="input" value={form.fullName}
                onChange={(e) => set("fullName", e.target.value)} />
            </div>
            <div className="field">
              <label className="label" htmlFor="nik">NIK</label>
              <input id="nik" className="input" inputMode="numeric" maxLength={16} placeholder="16 digit angka"
                value={form.nik} onChange={(e) => set("nik", e.target.value.replace(/\D/g, ""))} />
            </div>
            <div className="field">
              <label className="label" htmlFor="phone">Nomor HP</label>
              <input id="phone" className="input" inputMode="tel" placeholder="08xxxxxxxxxx"
                value={form.phone} onChange={(e) => set("phone", e.target.value)} />
            </div>
            <div className="field">
              <label className="label" htmlFor="purpose">Keperluan</label>
              <select id="purpose" className="input" value={form.purpose}
                onChange={(e) => set("purpose", e.target.value)}>
                {PURPOSES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="label" htmlFor="address">Alamat domisili</label>
              <textarea id="address" className="input" rows={3} placeholder="Alamat lengkap"
                value={form.address} onChange={(e) => set("address", e.target.value)} />
            </div>
            <p className="alert info" style={{ margin: 0 }}>
              Gunakan data dummy selama masa belajar. Jangan masukkan NIK asli.
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="stack">
            <div className="field">
              <label className="label" htmlFor="ktp">Foto KTP</label>
              <input id="ktp" type="file" accept=".jpg,.jpeg,.png,.pdf" className="input"
                onChange={(e) => setKtp(e.target.files?.[0] ?? null)} />
              <span className="hint">JPG, PNG, atau PDF. Maksimal 5 MB.</span>
              {ktp && <span className="picked">✓ {ktp.name}</span>}
            </div>
            <div className="field">
              <label className="label" htmlFor="photo">Pas foto</label>
              <input id="photo" type="file" accept=".jpg,.jpeg,.png" className="input"
                onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
              <span className="hint">JPG atau PNG. Maksimal 5 MB.</span>
              {photo && <span className="picked">✓ {photo.name}</span>}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h3 style={{ marginBottom: 14 }}>Periksa kembali data Anda</h3>
            <dl className="kv">
              <dt>Nama</dt><dd>{form.fullName}</dd>
              <dt>NIK</dt><dd>{form.nik}</dd>
              <dt>No. HP</dt><dd>{form.phone}</dd>
              <dt>Keperluan</dt><dd>{form.purpose}</dd>
              <dt>Alamat</dt><dd>{form.address}</dd>
              <dt>Foto KTP</dt><dd>{ktp?.name ?? "-"}</dd>
              <dt>Pas foto</dt><dd>{photo?.name ?? "-"}</dd>
            </dl>
          </div>
        )}

        {error && <p className="alert err" role="alert" style={{ margin: "16px 0 0" }}>{error}</p>}

        <div className="wnav">
          {step > 1
            ? <button onClick={() => { setError(""); setStep(step - 1); }} disabled={loading}
                className="btn ghost">Kembali</button>
            : <span />}
          {step < 3
            ? <button onClick={next} className="btn">Lanjut</button>
            : <button onClick={submit} disabled={loading} className="btn ok">
                {loading ? "Mengirim..." : "Kirim permohonan"}
              </button>}
        </div>
      </div>
    </div>
  );
}
