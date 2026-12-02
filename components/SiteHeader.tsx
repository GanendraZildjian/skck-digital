"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function SiteHeader() {
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setLoggedIn(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <header className="site-header no-print">
      <div className="wrap bar">
        <Link href="/" className="logo">
          <span className="shield" aria-hidden="true">S</span>
          <span>
            <b>SKCK Digital</b>
            <small>Layanan Kepolisian Digital (Prototipe)</small>
          </span>
        </Link>
        <nav className="nav" aria-label="Navigasi utama">
          <Link href="/" className="hide-sm">Beranda</Link>
          <Link href="/verify" className="hide-sm">Cek Keaslian</Link>
          {loggedIn === true && (
            <>
              <Link href="/dashboard" className="btn sm">Dashboard</Link>
              <button onClick={logout} className="btn sm ghost">Keluar</button>
            </>
          )}
          {loggedIn === false && (
            <>
              <Link href="/login" className="btn sm ghost">Masuk</Link>
              <Link href="/register" className="btn sm">Daftar</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
