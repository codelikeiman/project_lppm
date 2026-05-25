import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:wght@500;600&family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap');

  html,
  body,
  #root {
    height: 100%;
    margin: 0;
  }

  body {
    overflow: hidden;
  }

  .prpm-wrap {
    height: 100dvh;
    display: flex;
    font-family: 'DM Sans', sans-serif;
    background: #eef1f8;
    color: #1a2540;
    overflow: hidden;
  }

  .prpm-stage {
    flex: 1;
    padding: 20px;
    overflow: hidden;
  }

  .prpm-shell {
    height: 100%;
    max-width: 1200px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: 1fr;
    border-radius: 24px;
    overflow: hidden;
    border: 1px solid #e4e9f5;
    background: #eef1f8;
    box-shadow: 0 10px 40px rgba(20, 40, 100, 0.08);
  }

  @media (min-width: 1024px) {
    .prpm-shell {
      grid-template-columns: 460px minmax(0, 1fr);
    }
  }

  .prpm-left {
    display: none;
    position: relative;
    overflow: hidden;
    background: linear-gradient(155deg, #0f2351 0%, #1e3a6e 55%, #2a5298 100%);
    padding: 36px 34px;
  }

  @media (min-width: 1024px) {
    .prpm-left {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 100%;
    }
  }

  .prpm-left-content,
  .prpm-left-quote,
  .prpm-left-footer {
    position: relative;
    z-index: 1;
  }

  .prpm-right {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 28px 22px;
    min-height: 0;
    overflow: hidden;
  }

  .prpm-main {
    width: 100%;
    max-width: 500px;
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
    font-weight: 600;
    margin-bottom: 14px;
    box-shadow: 0 1px 3px rgba(20, 40, 100, 0.05);
  }

  .prpm-badge-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 10px;
    background: linear-gradient(135deg, #1e3a6e, #3b6fd4);
  }

  .prpm-intro {
    margin-bottom: 18px;
  }

  .prpm-title {
    font-family: 'Lora', serif;
    font-size: 30px;
    line-height: 1.2;
    font-weight: 600;
    color: #1a2540;
    margin: 0 0 8px;
  }

  .prpm-subtitle {
    font-size: 16px;
    line-height: 1.6;
    color: #5f6f90;
    margin: 0;
  }

  .prpm-card {
    background: #ffffff;
    border-radius: 20px;
    box-shadow: 0 6px 28px rgba(20, 40, 100, 0.08), 0 1px 4px rgba(20, 40, 100, 0.05);
    padding: 24px;
    border: 1px solid #e4e9f5;
  }

  .prpm-card-header {
    margin-bottom: 18px;
    padding-bottom: 14px;
    border-bottom: 1px solid #e7edf7;
  }

  .prpm-card-title {
    font-size: 21px;
    line-height: 1.3;
    font-weight: 700;
    color: #1a2540;
    margin: 0 0 4px;
  }

  .prpm-card-desc {
    font-size: 15px;
    line-height: 1.6;
    color: #66789a;
    margin: 0;
  }

  .prpm-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .prpm-field {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .prpm-label {
    display: block;
    font-size: 15px;
    font-weight: 700;
    color: #334155;
    line-height: 1.5;
    letter-spacing: 0.01em;
  }

  .prpm-help {
    font-size: 14px;
    line-height: 1.5;
    color: #7a8aaa;
    margin: 0;
  }

  .prpm-input {
    width: 100%;
    font-family: 'DM Sans', sans-serif;
    font-size: 16px;
    line-height: 1.5;
    border: 1.5px solid #dde3ef;
    border-radius: 12px;
    padding: 13px 16px;
    outline: none;
    background: #f6f8fd;
    color: #1a2540;
    transition: all 0.2s;
  }

  .prpm-input:focus {
    border-color: #3b6fd4;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(59, 111, 212, 0.12);
  }

  .prpm-input::placeholder {
    color: #9aa5be;
  }

  .prpm-password-wrap {
    position: relative;
  }

  .prpm-password-input {
    padding-right: 148px;
  }

  .prpm-eye {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    background: #ffffff;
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
    color: #1e3a6e;
    border-color: #c5d3eb;
    background: #f8faff;
  }

  .prpm-btn {
    width: 100%;
    font-family: 'DM Sans', sans-serif;
    font-size: 16px;
    line-height: 1.5;
    font-weight: 700;
    padding: 13px 18px;
    border-radius: 12px;
    border: none;
    background: linear-gradient(135deg, #1e3a6e 0%, #3b6fd4 100%);
    color: #ffffff;
    cursor: pointer;
    transition: all 0.2s;
    letter-spacing: 0.2px;
  }

  .prpm-btn:hover:not(:disabled) {
    opacity: 0.95;
    transform: translateY(-1px);
    box-shadow: 0 8px 22px rgba(30, 58, 110, 0.22);
  }

  .prpm-btn:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .prpm-alert {
    font-size: 15px;
    line-height: 1.6;
    color: #c0392b;
    background: #fdf3f2;
    border: 1px solid #f5c0bc;
    border-radius: 12px;
    padding: 12px 14px;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 16px;
  }

  .prpm-alert svg {
    flex-shrink: 0;
    margin-top: 2px;
  }

  .prpm-footer {
    margin-top: 14px;
    text-align: center;
    font-size: 15px;
    line-height: 1.6;
    color: #6f7f9f;
  }

  .prpm-link {
    color: #3b6fd4;
    font-weight: 700;
    text-decoration: none;
  }

  .prpm-link:hover {
    text-decoration: underline;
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
    background: rgba(255, 255, 255, 0.12);
    border: 1.5px solid rgba(255, 255, 255, 0.22);
    display: flex;
    align-items: center;
    justify-content: center;
    backdrop-filter: blur(4px);
    flex-shrink: 0;
  }

  .prpm-brand-copy h1 {
    font-family: 'Lora', serif;
    font-size: 28px;
    font-weight: 600;
    line-height: 1.2;
    color: #ffffff;
    margin: 0 0 6px;
  }

  .prpm-brand-copy p {
    font-size: 14px;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.72);
    margin: 0;
    max-width: 28ch;
  }

  .prpm-kicker {
    display: inline-block;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #f5c842;
    margin-bottom: 12px;
  }

  .prpm-left-heading {
    font-family: 'Lora', serif;
    font-size: 24px;
    line-height: 1.35;
    color: #ffffff;
    margin: 0 0 12px;
  }

  .prpm-left-text {
    font-size: 15px;
    line-height: 1.75;
    color: rgba(255, 255, 255, 0.78);
    margin: 0;
    max-width: 32ch;
  }

  .prpm-quote-box {
    border-top: 1px solid rgba(255, 255, 255, 0.16);
    border-bottom: 1px solid rgba(255, 255, 255, 0.16);
    padding: 18px 0;
  }

  .prpm-quote-bar {
    width: 40px;
    height: 3px;
    border-radius: 999px;
    background: #f5c842;
    margin-bottom: 14px;
  }

  .prpm-quote-box p {
    font-family: 'Lora', serif;
    font-size: 18px;
    line-height: 1.7;
    font-style: italic;
    color: rgba(255, 255, 255, 0.92);
    margin: 0;
  }

  .prpm-chip-list {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .prpm-chip {
    font-size: 13px;
    line-height: 1.4;
    font-weight: 600;
    background: rgba(255, 255, 255, 0.09);
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 999px;
    padding: 7px 13px;
    color: rgba(255, 255, 255, 0.8);
  }

  .prpm-fade {
    animation: prpmFade 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .prpm-fade:nth-child(1) { animation-delay: 0.05s; }
  .prpm-fade:nth-child(2) { animation-delay: 0.12s; }
  .prpm-fade:nth-child(3) { animation-delay: 0.19s; }
  .prpm-fade:nth-child(4) { animation-delay: 0.26s; }
  .prpm-fade:nth-child(5) { animation-delay: 0.33s; }
  .prpm-fade:nth-child(6) { animation-delay: 0.40s; }

  @keyframes prpmFade {
    from { opacity: 0; transform: translateY(16px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes prpmSpin {
    to { transform: rotate(360deg); }
  }

  @media (max-width: 1023px) {
    .prpm-stage {
      padding: 16px;
    }

    .prpm-shell {
      box-shadow: none;
      border: none;
      border-radius: 0;
      background: transparent;
    }

    .prpm-right {
      padding: 0;
    }

    .prpm-main {
      max-width: 520px;
    }
  }

  @media (max-width: 640px) {
    html,
    body,
    #root,
    .prpm-wrap,
    .prpm-stage {
      height: auto;
      min-height: 100dvh;
      overflow: visible;
    }

    body {
      overflow: auto;
    }

    .prpm-stage {
      padding: 18px 14px;
    }

    .prpm-shell {
      height: auto;
    }

    .prpm-right {
      align-items: flex-start;
      padding: 0;
    }

    .prpm-title {
      font-size: 26px;
    }

    .prpm-card {
      padding: 20px 18px;
      border-radius: 18px;
    }

    .prpm-card-title {
      font-size: 20px;
    }

    .prpm-password-input {
      padding-right: 16px;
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

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, loading, error, clearError } = useAuthStore()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)

  const handleChange = (e) => { clearError(); setForm(f => ({ ...f, [e.target.name]: e.target.value })) }
  const handleSubmit = async (e) => {
    e.preventDefault()
    try { await login(form.email, form.password); navigate('/dashboard') } catch { }
  }

  useEffect(() => {
    const previousHtmlOverflow = document.documentElement.style.overflow
    const previousBodyOverflow = document.body.style.overflow

    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'

    return () => {
      document.documentElement.style.overflow = previousHtmlOverflow
      document.body.style.overflow = previousBodyOverflow
    }
  }, [])

  return (
    <>
      <style>{STYLES}</style>

      <main className="prpm-wrap">
        <div className="prpm-stage">
          <div className="prpm-shell">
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

              <header className="prpm-left-content prpm-fade">
                <div className="prpm-brand">
                  <div className="prpm-brand-mark">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f5c842" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                    </svg>
                  </div>

                  <div className="prpm-brand-copy">
                    <h1>LPPM</h1>
                    <p>Platform Riset &amp; Pengabdian Masyarakat untuk pengelolaan proposal, evaluasi, monitoring, dan pelaporan.</p>
                  </div>
                </div>
              </header>

              <section className="prpm-left-content prpm-fade" aria-labelledby="prpm-platform-title">
                <span className="prpm-kicker">Portal Akademik</span>
                <h2 id="prpm-platform-title" className="prpm-left-heading">
                  Masuk untuk melanjutkan proses penelitian dan pengabdian secara terstruktur.
                </h2>
                <p className="prpm-left-text">
                  Halaman ini membantu dosen dan pengelola meninjau progres, mengakses dokumen, dan melanjutkan tahapan kerja dengan alur yang jelas.
                </p>
              </section>

              <section className="prpm-left-quote prpm-fade" aria-label="Pesan platform">
                <div className="prpm-quote-box">
                  <div className="prpm-quote-bar" />
                  <p>
                    "Mendukung ekosistem penelitian yang inovatif dan berdampak bagi masyarakat."
                  </p>
                </div>
              </section>

              <footer className="prpm-left-footer prpm-fade">
                <div className="prpm-chip-list" aria-label="Fitur utama">
                  {['Proposal', 'Review', 'Laporan', 'Monitoring'].map(t => (
                    <span key={t} className="prpm-chip">
                      {t}
                    </span>
                  ))}
                </div>
              </footer>
            </aside>

            {/* area login dipusatkan penuh agar terasa seperti auth page */}
            <section className="prpm-right" aria-labelledby="login-page-title">
              <div className="prpm-main">
                <div className="prpm-intro prpm-fade">
                  <div className="prpm-badge">
                    <span className="prpm-badge-icon" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f5c842" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                      </svg>
                    </span>
                    Akses Akun LPPM
                  </div>

                  <h2 id="login-page-title" className="prpm-title">
                    Selamat Datang
                  </h2>

                  <p className="prpm-subtitle">
                    Masuk ke akun Anda untuk melihat dokumen, meninjau progres, dan melanjutkan pengelolaan kegiatan penelitian maupun pengabdian masyarakat.
                  </p>
                </div>

                <article className="prpm-card prpm-fade">
                  <header className="prpm-card-header">
                    <h3 className="prpm-card-title">Login Pengguna</h3>
                    <p className="prpm-card-desc">
                      Silakan isi alamat email institusi dan password akun Anda dengan benar.
                    </p>
                  </header>

                  {error && (
                    <div className="prpm-alert prpm-fade" role="alert" aria-live="polite">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="prpm-form">
                    <div className="prpm-field prpm-fade">
                      <label htmlFor="email" className="prpm-label">Alamat Email</label>
                      <p className="prpm-help">Gunakan email resmi yang terdaftar pada sistem.</p>
                      <input
                        id="email"
                        className="prpm-input"
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        placeholder="nama@institusi.ac.id"
                        autoComplete="email"
                      />
                    </div>

                    <div className="prpm-field prpm-fade">
                      <label htmlFor="password" className="prpm-label">Password</label>
                      <p className="prpm-help">Masukkan password akun untuk melanjutkan ke dashboard.</p>

                      <div className="prpm-password-wrap">
                        <input
                          id="password"
                          className="prpm-input prpm-password-input"
                          type={showPwd ? 'text' : 'password'}
                          name="password"
                          value={form.password}
                          onChange={handleChange}
                          required
                          placeholder="Masukkan password"
                          autoComplete="current-password"
                        />

                        <button
                          type="button"
                          className="prpm-eye"
                          onClick={() => setShowPwd(v => !v)}
                          aria-label={showPwd ? 'Sembunyikan password' : 'Tampilkan password'}
                          aria-pressed={showPwd}
                          aria-controls="password"
                        >
                          <EyeIcon open={showPwd} />
                          <span>{showPwd ? 'Sembunyikan' : 'Tampilkan'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="prpm-fade">
                      <button type="submit" className="prpm-btn" disabled={loading}>
                        {loading
                          ? (
                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ animation: 'prpmSpin 0.8s linear infinite' }} aria-hidden="true">
                                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                              </svg>
                              Memproses...
                            </span>
                          )
                          : 'Masuk ke Dashboard'}
                      </button>
                    </div>
                  </form>
                </article>

                <p className="prpm-footer prpm-fade">
                  Belum punya akun?{' '}
                  <Link to="/register" className="prpm-link">
                    Daftar Sekarang
                  </Link>
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  )
}