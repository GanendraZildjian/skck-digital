import Link from "next/link";
import VerifyBox from "@/components/VerifyBox";

const STEPS = [
  { t: "Buat akun", d: "Daftar dengan email dan kata sandi. Gunakan data dummy selama masa belajar." },
  { t: "Isi data & unggah dokumen", d: "Lengkapi data diri, lalu unggah foto KTP dan pas foto." },
  { t: "Verifikasi petugas", d: "Petugas memeriksa berkas. Status Anda berubah otomatis tanpa perlu menyegarkan halaman." },
  { t: "Bayar & terima SKCK", d: "Bayar biaya penerbitan (simulasi), lalu cetak SKCK digital ber-QR." },
];

const FAQ = [
  { q: "Apakah ini layanan resmi Polri?", a: "Bukan. Ini prototipe untuk belajar pengembangan web. Dokumen yang diterbitkan tidak berlaku untuk keperluan apa pun." },
  { q: "Data apa yang boleh saya masukkan?", a: "Gunakan data dummy saja. Jangan memasukkan NIK, foto KTP, atau data pribadi asli." },
  { q: "Bagaimana memeriksa keaslian sertifikat?", a: "Pindai QR pada sertifikat atau masukkan kode verifikasinya di halaman Cek Keaslian. Pemeriksaan bisa dilakukan tanpa login." },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <span className="pill">Prototipe layanan kepolisian digital</span>
            <h1>Ajukan SKCK secara online, dari mana saja.</h1>
            <p className="lead">
              Isi data, unggah dokumen, pantau verifikasi, bayar, lalu cetak SKCK digital
              ber-QR. Seluruh proses di prototipe ini memakai data dummy.
            </p>
            <div className="cta">
              <Link href="/register" className="btn">Ajukan SKCK</Link>
              <Link href="/login" className="btn ghost">Saya sudah punya akun</Link>
            </div>
          </div>
          <div className="card top">
            <h3>Cek keaslian SKCK</h3>
            <p className="hint" style={{ marginBottom: 14 }}>
              Periksa apakah sebuah sertifikat benar-benar diterbitkan oleh sistem ini.
            </p>
            <VerifyBox />
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap mid">
          <h2>Alur permohonan</h2>
          <p className="sub">Empat langkah dari pendaftaran sampai SKCK terbit.</p>
          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s.t}>
                <div>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec alt">
        <div className="wrap">
          <h2>Persyaratan &amp; biaya</h2>
          <p className="sub">Siapkan hal berikut sebelum mengajukan.</p>
          <div className="two">
            <div className="card">
              <h3>Persyaratan</h3>
              <ul className="check">
                <li>Nama lengkap sesuai KTP</li>
                <li>NIK 16 digit</li>
                <li>Nomor HP aktif (08xxxxxxxxxx)</li>
                <li>Alamat domisili lengkap</li>
                <li>Foto KTP (JPG/PNG/PDF, maks. 5 MB)</li>
                <li>Pas foto (JPG/PNG, maks. 5 MB)</li>
              </ul>
            </div>
            <div className="card">
              <h3>Biaya &amp; ketentuan</h3>
              <table className="rows">
                <tbody>
                  <tr><td>Biaya penerbitan</td><td>Rp30.000</td></tr>
                  <tr><td>Masa berlaku</td><td>6 bulan</td></tr>
                  <tr><td>Pembayaran</td><td>Simulasi</td></tr>
                  <tr><td>Format dokumen</td><td>Cetak / PDF ber-QR</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap mid">
          <h2>Pertanyaan umum</h2>
          <p className="sub">Hal yang sering ditanyakan.</p>
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
