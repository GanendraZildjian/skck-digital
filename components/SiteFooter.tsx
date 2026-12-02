import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="site-footer no-print">
      <div className="wrap cols">
        <div>
          <h3>SKCK Digital</h3>
          <p>
            Proyek belajar pengembangan web (Next.js + Supabase). Seluruh data pada
            prototipe ini adalah data dummy.
          </p>
        </div>
        <div>
          <h3>Layanan</h3>
          <Link href="/register">Ajukan SKCK</Link>
          <Link href="/verify">Cek keaslian</Link>
        </div>
        <div>
          <h3>Akun</h3>
          <Link href="/login">Masuk</Link>
          <Link href="/dashboard">Dashboard</Link>
        </div>
      </div>
      <div className="wrap copy">
        © 2026 SKCK Digital (Prototipe). Bukan layanan resmi Polri.
      </div>
    </footer>
  );
}
