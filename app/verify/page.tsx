import VerifyBox from "@/components/VerifyBox";

export default function VerifyIndexPage() {
  return (
    <div className="wrap narrow auth">
      <div className="card top">
        <h1>Cek keaslian SKCK</h1>
        <p className="sub" style={{ marginBottom: 20 }}>
          Masukkan kode verifikasi pada sertifikat, atau pindai QR-nya. Tidak perlu login.
        </p>
        <VerifyBox />
      </div>
    </div>
  );
}
