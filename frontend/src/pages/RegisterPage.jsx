import { useState } from 'react'
import { Link } from 'react-router-dom'
import useAuthStore from '../store/authStore'

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:wght@500;600&family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap');

  html,
  body,
  #root {
    height: 100%;
    margin: 0;
  }

  .prpm-wrap {
    min-height: 100vh;
    height: 100dvh;
    display: flex;
    font-family: 'DM Sans', sans-serif;
    background: #eef1f8;
    overflow: hidden;
  }

  .prpm-shell {
    flex: 1;
    max-width: 1240px;
    margin: 0 auto;
    width: 100%;
    padding: 18px;
    display: grid;
    grid-template-columns: 1fr;
    gap: 0;
    overflow: hidden;
  }

  .prpm-frame {
    min-height: 0;
    height: 100%;
    display: grid;
    grid-template-columns: 1fr;
    border-radius: 24px;
    overflow: hidden;
    border: 1px solid #e4e9f5;
    background: #eef1f8;
    box-shadow: 0 10px 40px rgba(20,40,100,0.08);
  }

  @media (min-width: 1024px) {
    .prpm-frame {
      grid-template-columns: 420px minmax(0, 1fr);
    }
  }

  .prpm-left {
    display: none;
    position: relative;
    overflow: hidden;
    background: linear-gradient(155deg,#0f2351 0%,#1e3a6e 55%,#2a5298 100%);
    padding: 34px 30px;
  }

  @media (min-width: 1024px) {
    .prpm-left {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 0;
    }
  }

  .prpm-left-top,
  .prpm-left-middle,
  .prpm-left-bottom {
    position: relative;
    z-index: 1;
  }

  .prpm-right {
    min-height: 0;
    display: flex;
    flex-direction: column;
    padding: 26px 22px;
    overflow: hidden;
  }

  .prpm-right-scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    padding-right: 4px;
  }

  .prpm-right-scroll::-webkit-scrollbar {
    width: 8px;
  }

  .prpm-right-scroll::-webkit-scrollbar-thumb {
    background: #d3dbeb;
    border-radius: 999px;
  }

  .prpm-right-scroll::-webkit-scrollbar-track {
    background: transparent;
  }

  .prpm-main {
    width: 100%;
    max-width: 500px;
    margin: 0 auto;
  }

  .prpm-hero {
    margin-bottom: 16px;
  }

  .prpm-badge {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    border-radius: 14px;
    background: #ffffff;
    border: 1px solid #dbe3f1;
    color: #1e3a6e;
    font-size: 14px;
    font-weight: 700;
    margin-bottom: 12px;
    box-shadow: 0 1px 3px rgba(20,40,100,0.05);
  }

  .prpm-badge-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 10px;
    background: linear-gradient(135deg,#1e3a6e,#3b6fd4);
  }

  .prpm-title {
    font-family: 'Lora', serif;
    font-size: 30px;
    font-weight: 600;
    color: #1a2540;
    line-height: 1.2;
    margin: 0 0 8px;
  }

  .prpm-subtitle {
    font-size: 16px;
    color: #66789a;
    line-height: 1.65;
    margin: 0;
  }

  .prpm-role-switch {
    background: #edf0f8;
    border-radius: 14px;
    padding: 4px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px;
    margin-bottom: 14px;
  }

  .prpm-tab {
    font-family: 'DM Sans',sans-serif;
    font-size: 15px;
    font-weight: 600;
    padding: 10px 12px;
    border-radius: 10px;
    border: none;
    cursor: pointer;
    transition: all 0.2s;
    min-height: 44px;
  }

  .prpm-tab.active {
    background: #fff;
    color: #1e3a6e;
    box-shadow: 0 2px 8px rgba(20,40,100,0.12);
  }

  .prpm-tab.inactive {
    background: transparent;
    color: #7a8aaa;
  }

  .prpm-tab.inactive:hover {
    color: #1e3a6e;
  }

  .prpm-card {
    background: #fff;
    border-radius: 18px;
    box-shadow: 0 4px 28px rgba(20,40,100,0.09),0 1px 4px rgba(20,40,100,0.06);
    padding: 22px;
    border: 1px solid #e4e9f5;
  }

  .prpm-card-header {
    margin-bottom: 14px;
    padding-bottom: 12px;
    border-bottom: 1px solid #edf0f8;
  }

  .prpm-card-title {
    font-size: 20px;
    font-weight: 700;
    color: #1a2540;
    line-height: 1.3;
    margin: 0 0 4px;
  }

  .prpm-card-desc {
    font-size: 15px;
    color: #6f7f9f;
    line-height: 1.6;
    margin: 0;
  }

  .prpm-alert {
    font-size: 14px;
    color: #c0392b;
    background: #fdf3f2;
    border: 1px solid #f5c0bc;
    border-radius: 10px;
    padding: 10px 12px;
    margin-bottom: 14px;
    display: flex;
    align-items: flex-start;
    gap: 8px;
    line-height: 1.6;
  }

  .prpm-form {
    display: flex;
    flex-direction: column;
  }

  .prpm-section-label {
    font-size: 12px;
    font-weight: 700;
    color: #8d9bb5;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin: 0 0 10px;
  }

  .prpm-divider {
    border: none;
    border-top: 1px solid #edf0f8;
    margin: 14px 0;
  }

  .prpm-fields {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .prpm-grid2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .prpm-field {
    display: flex;
    flex-direction: column;
  }

  .prpm-label {
    display: block;
    font-size: 15px;
    font-weight: 700;
    color: #4a5568;
    margin-bottom: 6px;
    line-height: 1.5;
  }

  .prpm-optional {
    color: #b0bbd0;
    font-weight: 500;
    margin-left: 4px;
  }

  .prpm-input {
    width: 100%;
    font-family: 'DM Sans',sans-serif;
    font-size: 16px;
    line-height: 1.5;
    border: 1.5px solid #dde3ef;
    border-radius: 12px;
    padding: 12px 14px;
    outline: none;
    background: #f6f8fd;
    color: #1a2540;
    transition: all 0.2s;
  }

  .prpm-input:focus {
    border-color: #3b6fd4;
    background: #fff;
    box-shadow: 0 0 0 3px rgba(59,111,212,0.12);
  }

  .prpm-input::placeholder {
    color: #9aa5be;
  }

  .prpm-password-wrap {
    position: relative;
  }

  .prpm-password-input {
    padding-right: 146px;
  }

  .prpm-eye {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    background: #fff;
    border: 1px solid #d8e1f0;
    border-radius: 10px;
    cursor: pointer;
    color: #51627f;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 40px;
    padding: 0 12px;
    font-size: 14px;
    font-weight: 600;
    transition: color 0.2s, border-color 0.2s, background 0.2s;
  }

  .prpm-eye:hover {
    color: #3b6fd4;
    border-color: #cbd7eb;
    background: #f8faff;
  }

  .prpm-btn {
    width: 100%;
    font-family: 'DM Sans',sans-serif;
    font-size: 16px;
    font-weight: 700;
    padding: 13px 16px;
    border-radius: 12px;
    border: none;
    background: linear-gradient(135deg,#1e3a6e 0%,#3b6fd4 100%);
    color: #fff;
    cursor: pointer;
    transition: all 0.2s;
    letter-spacing: 0.2px;
    margin-top: 18px;
  }

  .prpm-btn:hover:not(:disabled) {
    opacity: 0.91;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(30,58,110,0.28);
  }

  .prpm-btn:active:not(:disabled) {
    transform: translateY(0);
  }

  .prpm-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .prpm-footer {
    text-align: center;
    font-size: 15px;
    color: #7a8aaa;
    margin-top: 14px;
    line-height: 1.6;
  }

  .prpm-link {
    color: #3b6fd4;
    font-weight: 700;
    text-decoration: none;
  }

  .prpm-link:hover {
    text-decoration: underline;
  }

  .prpm-fade {
    animation: prpmFade 0.5s cubic-bezier(0.22,1,0.36,1) both;
  }

  .prpm-fade:nth-child(1){animation-delay:0.04s}
  .prpm-fade:nth-child(2){animation-delay:0.10s}
  .prpm-fade:nth-child(3){animation-delay:0.16s}
  .prpm-fade:nth-child(4){animation-delay:0.22s}
  .prpm-fade:nth-child(5){animation-delay:0.28s}
  .prpm-fade:nth-child(6){animation-delay:0.34s}
  .prpm-fade:nth-child(7){animation-delay:0.40s}

  @keyframes prpmFade {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes prpmSpin {
    to { transform: rotate(360deg); }
  }

  .prpm-brand {
    display: flex;
    align-items: flex-start;
    gap: 14px;
  }

  .prpm-brand-mark {
    width: 56px;
    height: 56px;
    border-radius: 16px;
    background: rgba(255,255,255,0.1);
    border: 1.5px solid rgba(255,255,255,0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    backdrop-filter: blur(4px);
    flex-shrink: 0;
  }

  .prpm-brand-copy h1 {
    font-family: 'Lora',serif;
    font-size: 28px;
    font-weight: 600;
    color: #fff;
    margin: 0 0 6px;
    line-height: 1.2;
  }

  .prpm-brand-copy p {
    font-size: 14px;
    color: rgba(255,255,255,0.66);
    margin: 0;
    line-height: 1.6;
  }

  .prpm-left-kicker {
    font-size: 12px;
    font-weight: 700;
    color: #f5c842;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin-bottom: 12px;
    display: inline-block;
  }

  .prpm-left-title {
    font-family: 'Lora',serif;
    font-size: 24px;
    color: #fff;
    line-height: 1.35;
    margin: 0 0 12px;
  }

  .prpm-left-text {
    font-size: 15px;
    color: rgba(255,255,255,0.78);
    line-height: 1.75;
    margin: 0;
  }

  .prpm-quote {
    border-top: 1px solid rgba(255,255,255,0.16);
    border-bottom: 1px solid rgba(255,255,255,0.16);
    padding: 18px 0;
  }

  .prpm-quote-bar {
    width: 38px;
    height: 3px;
    background: #f5c842;
    margin-bottom: 14px;
    border-radius: 999px;
  }

  .prpm-quote p {
    font-family: 'Lora',serif;
    font-size: 18px;
    color: rgba(255,255,255,0.9);
    line-height: 1.7;
    font-style: italic;
    margin: 0;
  }

  .prpm-availability {
    font-size: 12px;
    color: rgba(255,255,255,0.48);
    margin: 0 0 12px;
    font-weight: 500;
    letter-spacing: 0.04em;
  }

  .prpm-role-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .prpm-role-card {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 12px;
    padding: 12px 14px;
  }

  .prpm-role-icon {
    font-size: 18px;
    line-height: 1.2;
  }

  .prpm-role-card p {
    margin: 0;
  }

  .prpm-role-name {
    font-size: 14px;
    font-weight: 700;
    color: #fff;
    margin-bottom: 3px;
  }

  .prpm-role-desc {
    font-size: 12px;
    color: rgba(255,255,255,0.58);
    line-height: 1.5;
  }

  .prpm-success-wrap {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #eef1f8;
    padding: 20px;
  }

  .prpm-success-box {
    text-align: center;
    max-width: 400px;
    width: 100%;
  }

  .prpm-success-icon {
    width: 68px;
    height: 68px;
    border-radius: 999px;
    background: linear-gradient(135deg,#e8f5e9,#c8e6c9);
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 18px;
  }

  .prpm-success-title {
    font-family: 'Lora',serif;
    font-size: 26px;
    font-weight: 600;
    color: #1a2540;
    margin: 0 0 10px;
  }

  .prpm-success-text {
    font-size: 16px;
    color: #6f7f9f;
    line-height: 1.65;
    margin: 0 0 8px;
  }

  .prpm-success-subtext {
    font-size: 14px;
    color: #9aa5be;
    margin: 0 0 24px;
    line-height: 1.6;
  }

  @media (max-width: 1023px) {
    .prpm-wrap {
      height: auto;
      overflow: visible;
    }

    .prpm-shell {
      padding: 16px;
      overflow: visible;
    }

    .prpm-frame {
      height: auto;
      border: none;
      box-shadow: none;
      border-radius: 0;
      overflow: visible;
      background: transparent;
    }

    .prpm-right {
      padding: 0;
      overflow: visible;
    }

    .prpm-right-scroll {
      overflow: visible;
      padding-right: 0;
    }

    .prpm-main {
      max-width: 560px;
    }
  }

  @media (max-width: 640px) {
    .prpm-shell {
      padding: 18px 14px;
    }

    .prpm-title {
      font-size: 26px;
    }

    .prpm-card {
      padding: 18px;
      border-radius: 16px;
    }

    .prpm-grid2 {
      grid-template-columns: 1fr;
    }

    .prpm-password-input {
      padding-right: 14px;
    }

    .prpm-eye {
      position: static;
      transform: none;
      width: 100%;
      justify-content: center;
      margin-top: 10px;
      height: 44px;
    }
  }
`

const EyeIcon = ({ open }) => open
  ? (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  )

const Field = ({ label, name, type = 'text', value, onChange, placeholder, required, half }) => (
  <div className={`prpm-field ${half ? 'prpm-field-half' : ''}`}>
    <label className="prpm-label">
      {label}
      {!required && <span className="prpm-optional">(opsional)</span>}
    </label>
    <input
      className="prpm-input"
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
    />
  </div>
)

export default function RegisterPage() {
  const { register, loading, error, clearError } = useAuthStore()
  const [role, setRole] = useState('dosen')
  const [success, setSuccess] = useState(false)
  const [showPwd, setShowPwd] = useState(false)
  const [form, setForm] = useState({ email: '', name: '', password: '', nidn: '', nim: '', programStudi: '', prodi: '' })

  const handleChange = (e) => { clearError(); setForm(f => ({ ...f, [e.target.name]: e.target.value })) }
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const payload = role === 'dosen'
        ? { email: form.email, name: form.name, password: form.password, nidn: form.nidn, programStudi: form.programStudi }
        : { email: form.email, name: form.name, password: form.password, nim: form.nim, prodi: form.prodi }
      await register(role, payload)
      setSuccess(true)
    } catch { }
  }

  if (success) return (
    <>
      <style>{STYLES}</style>
      <main className="prpm-success-wrap">
        <section className="prpm-success-box prpm-fade" aria-labelledby="success-title">
          <div className="prpm-success-icon">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#2e7d32" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 id="success-title" className="prpm-success-title">Pendaftaran Terkirim</h2>
          <p className="prpm-success-text">
            Akun Anda sedang menunggu persetujuan admin.
          </p>
          <p className="prpm-success-subtext">
            Anda akan dapat masuk setelah akun disetujui.
          </p>
          <Link to="/login" className="prpm-link" style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Kembali ke Login
          </Link>
        </section>
      </main>
    </>
  )

  return (
    <>
      <style>{STYLES}</style>

      <main className="prpm-wrap">
        <div className="prpm-shell">
          <div className="prpm-frame">

            {/* Panel kiri tetap statis */}
            <aside className="prpm-left" aria-label="Informasi platform">
              <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.06 }} viewBox="0 0 420 700" preserveAspectRatio="none" aria-hidden="true">
                {Array.from({ length: 12 }).map((_, i) => <line key={`v${i}`} x1={i * 38} y1="0" x2={i * 38} y2="700" stroke="#fff" strokeWidth="1" />)}
                {Array.from({ length: 20 }).map((_, i) => <line key={`h${i}`} x1="0" y1={i * 38} x2="420" y2={i * 38} stroke="#fff" strokeWidth="1" />)}
              </svg>

              <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.07 }} viewBox="0 0 420 700" aria-hidden="true">
                <circle cx="340" cy="100" r="160" fill="#fff" />
                <circle cx="50" cy="600" r="200" fill="#fff" />
              </svg>

              <div style={{ position: 'absolute', top: 0, left: 0, width: 4, height: '100%', background: 'linear-gradient(180deg,#f5c842,#e09020)' }} aria-hidden="true" />

              <header className="prpm-left-top prpm-fade">
                <div className="prpm-brand">
                  <div className="prpm-brand-mark">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f5c842" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                    </svg>
                  </div>
                  <div className="prpm-brand-copy">
                    <h1>LPPM</h1>
                    <p>Platform Riset &amp; Pengabdian Masyarakat</p>
                  </div>
                </div>
              </header>

              <section className="prpm-left-middle prpm-fade" aria-labelledby="register-context-title">
                <span className="prpm-left-kicker">Registrasi Pengguna</span>
                <h2 id="register-context-title" className="prpm-left-title">
                  Bergabung dalam ekosistem riset dan pengabdian yang terstruktur.
                </h2>
                <p className="prpm-left-text">
                  Pendaftaran dirancang agar dosen dan mahasiswa dapat masuk ke alur kerja akademik secara jelas, rapi, dan mudah dipahami.
                </p>

                <div className="prpm-quote" style={{ marginTop: 22 }}>
                  <div className="prpm-quote-bar" />
                  <p>
                    "Bergabunglah dan jadilah bagian dari komunitas peneliti terbaik."
                  </p>
                </div>
              </section>

              <footer className="prpm-left-bottom prpm-fade">
                <p className="prpm-availability">TERSEDIA UNTUK</p>
                <div className="prpm-role-list">
                  {[
                    { icon: '🎓', label: 'Dosen', desc: 'Buat dan kelola proposal penelitian.' },
                    { icon: '📚', label: 'Mahasiswa', desc: 'Bergabung sebagai anggota tim kegiatan.' },
                  ].map(item => (
                    <article key={item.label} className="prpm-role-card">
                      <span className="prpm-role-icon" aria-hidden="true">{item.icon}</span>
                      <div>
                        <p className="prpm-role-name">{item.label}</p>
                        <p className="prpm-role-desc">{item.desc}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </footer>
            </aside>

            {/* Panel kanan tetap satu layar, form boleh scroll internal */}
            <section className="prpm-right" aria-labelledby="register-page-title">
              <div className="prpm-right-scroll">
                <div className="prpm-main">
                  <header className="prpm-hero prpm-fade">
                    <div className="prpm-badge">
                      <span className="prpm-badge-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f5c842" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                        </svg>
                      </span>
                      Pendaftaran Akun LPPM
                    </div>

                    <h2 id="register-page-title" className="prpm-title">Buat Akun Baru</h2>
                    <p className="prpm-subtitle">
                      Daftar sebagai dosen atau mahasiswa untuk mengakses proses penelitian dan pengabdian masyarakat.
                    </p>
                  </header>

                  <div className="prpm-role-switch prpm-fade">
                    {[{ key: 'dosen', label: 'Dosen' }, { key: 'mahasiswa', label: 'Mahasiswa' }].map(t => (
                      <button
                        key={t.key}
                        type="button"
                        className={`prpm-tab ${role === t.key ? 'active' : 'inactive'}`}
                        onClick={() => { setRole(t.key); clearError() }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <article className="prpm-card prpm-fade">
                    <header className="prpm-card-header">
                      <h3 className="prpm-card-title">Formulir Registrasi</h3>
                      <p className="prpm-card-desc">
                        Lengkapi informasi berikut dengan data akun yang valid.
                      </p>
                    </header>

                    {error && (
                      <div className="prpm-alert" role="alert" aria-live="polite">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true">
                          <circle cx="12" cy="12" r="10" />
                          <line x1="12" y1="8" x2="12" y2="12" />
                          <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        <span>{error}</span>
                      </div>
                    )}

                    <form onSubmit={handleSubmit} className="prpm-form">
                      <p className="prpm-section-label">Informasi Akun</p>

                      <div className="prpm-fields">
                        <Field
                          label="Nama Lengkap"
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          placeholder="Nama lengkap Anda"
                          required
                        />

                        <Field
                          label="Email"
                          name="email"
                          type="email"
                          value={form.email}
                          onChange={handleChange}
                          placeholder="nama@institusi.ac.id"
                          required
                        />

                        <div className="prpm-field">
                          <label className="prpm-label">Password</label>
                          <div className="prpm-password-wrap">
                            <input
                              className="prpm-input prpm-password-input"
                              type={showPwd ? 'text' : 'password'}
                              name="password"
                              value={form.password}
                              onChange={handleChange}
                              required
                              placeholder="Min. 8 karakter"
                              autoComplete="new-password"
                            />
                            <button
                              type="button"
                              className="prpm-eye"
                              onClick={() => setShowPwd(v => !v)}
                              aria-label={showPwd ? 'Sembunyikan password' : 'Tampilkan password'}
                              aria-pressed={showPwd}
                            >
                              <EyeIcon open={showPwd} />
                              <span>{showPwd ? 'Sembunyikan' : 'Tampilkan'}</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <hr className="prpm-divider" />

                      <p className="prpm-section-label">{role === 'dosen' ? 'Data Dosen' : 'Data Mahasiswa'}</p>

                      {role === 'dosen' ? (
                        <div className="prpm-grid2">
                          <Field
                            label="NIDN"
                            name="nidn"
                            value={form.nidn}
                            onChange={handleChange}
                            placeholder="Opsional"
                          />
                          <Field
                            label="Program Studi"
                            name="programStudi"
                            value={form.programStudi}
                            onChange={handleChange}
                            placeholder="Opsional"
                          />
                        </div>
                      ) : (
                        <div className="prpm-grid2">
                          <Field
                            label="NIM"
                            name="nim"
                            value={form.nim}
                            onChange={handleChange}
                            placeholder="Opsional"
                          />
                          <Field
                            label="Prodi"
                            name="prodi"
                            value={form.prodi}
                            onChange={handleChange}
                            placeholder="Opsional"
                          />
                        </div>
                      )}

                      <button type="submit" className="prpm-btn prpm-fade" disabled={loading}>
                        {loading
                          ? (
                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ animation: 'prpmSpin 0.8s linear infinite' }} aria-hidden="true">
                                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                              </svg>
                              Mendaftar...
                            </span>
                          )
                          : 'Daftar Sekarang'}
                      </button>
                    </form>
                  </article>

                  <p className="prpm-footer prpm-fade">
                    Sudah punya akun?{' '}
                    <Link to="/login" className="prpm-link">Masuk</Link>
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  )
}