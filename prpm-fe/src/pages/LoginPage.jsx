import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:wght@500;600&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap');
  .prpm-wrap { min-height:100vh; display:flex; font-family:'DM Sans',sans-serif; background:#eef1f8; }
  .prpm-left {
    display:none; flex:0 0 420px;
    background:linear-gradient(155deg,#0f2351 0%,#1e3a6e 55%,#2a5298 100%);
    position:relative; overflow:hidden; padding:48px 44px;
    flex-direction:column; justify-content:space-between;
  }
  @media(min-width:768px){ .prpm-left { display:flex; } }
  .prpm-right { flex:1; display:flex; align-items:center; justify-content:center; padding:32px 20px; }
  .prpm-card {
    background:#fff; border-radius:16px;
    box-shadow:0 4px 28px rgba(20,40,100,0.09),0 1px 4px rgba(20,40,100,0.06);
    padding:30px 28px 26px; border:1px solid #e4e9f5;
  }
  .prpm-input {
    width:100%; font-family:'DM Sans',sans-serif; font-size:14px;
    border:1.5px solid #dde3ef; border-radius:10px; padding:10px 14px;
    outline:none; background:#f6f8fd; color:#1a2540; transition:all 0.2s;
  }
  .prpm-input:focus { border-color:#3b6fd4; background:#fff; box-shadow:0 0 0 3px rgba(59,111,212,0.12); }
  .prpm-input::placeholder { color:#9aa5be; }
  .prpm-btn {
    width:100%; font-family:'DM Sans',sans-serif; font-size:14px; font-weight:600;
    padding:11px; border-radius:10px; border:none;
    background:linear-gradient(135deg,#1e3a6e 0%,#3b6fd4 100%);
    color:#fff; cursor:pointer; transition:all 0.2s; letter-spacing:0.3px;
  }
  .prpm-btn:hover:not(:disabled) { opacity:0.91; transform:translateY(-1px); box-shadow:0 6px 20px rgba(30,58,110,0.28); }
  .prpm-btn:active:not(:disabled) { transform:translateY(0); }
  .prpm-btn:disabled { opacity:0.5; cursor:not-allowed; }
  .prpm-eye { position:absolute; right:12px; top:50%; transform:translateY(-50%); background:none; border:none; cursor:pointer; color:#9aa5be; display:flex; align-items:center; transition:color 0.2s; }
  .prpm-eye:hover { color:#3b6fd4; }
  .prpm-link { color:#3b6fd4; font-weight:600; text-decoration:none; }
  .prpm-link:hover { text-decoration:underline; }
  .prpm-fade { animation:prpmFade 0.5s cubic-bezier(0.22,1,0.36,1) both; }
  .prpm-fade:nth-child(1){animation-delay:0.05s} .prpm-fade:nth-child(2){animation-delay:0.12s}
  .prpm-fade:nth-child(3){animation-delay:0.19s} .prpm-fade:nth-child(4){animation-delay:0.26s}
  .prpm-fade:nth-child(5){animation-delay:0.33s} .prpm-fade:nth-child(6){animation-delay:0.40s}
  @keyframes prpmFade { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
  @keyframes prpmSpin { to{transform:rotate(360deg)} }
`

const EyeIcon = ({ open }) => open
  ? <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
  : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>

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

  return (
    <>
      <style>{STYLES}</style>
      <div className="prpm-wrap">

        {/* ── Left panel ── */}
        <div className="prpm-left">
          {/* Grid bg */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.06 }} viewBox="0 0 420 700" preserveAspectRatio="none">
            {Array.from({ length: 12 }).map((_, i) => <line key={`v${i}`} x1={i * 38} y1="0" x2={i * 38} y2="700" stroke="#fff" strokeWidth="1" />)}
            {Array.from({ length: 20 }).map((_, i) => <line key={`h${i}`} x1="0" y1={i * 38} x2="420" y2={i * 38} stroke="#fff" strokeWidth="1" />)}
          </svg>
          {/* Circles bg */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.07 }} viewBox="0 0 420 700">
            <circle cx="340" cy="100" r="160" fill="#fff" />
            <circle cx="50" cy="600" r="200" fill="#fff" />
          </svg>
          {/* Gold accent */}
          <div style={{ position: 'absolute', top: 0, left: 0, width: 4, height: '100%', background: 'linear-gradient(180deg,#f5c842,#e09020)' }} />

          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(255,255,255,0.1)', border: '1.5px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, backdropFilter: 'blur(4px)' }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f5c842" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
            </div>
            <h1 style={{ fontFamily: "'Lora',serif", fontSize: 28, fontWeight: 600, color: '#fff', margin: 0, lineHeight: 1.2 }}>LPPM</h1>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', marginTop: 6, fontWeight: 300 }}>Platform Riset &amp; Pengabdian Masyarakat</p>
          </div>

          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ width: 28, height: 2, background: '#f5c842', marginBottom: 16 }} />
            <p style={{ fontFamily: "'Lora',serif", fontSize: 17, color: 'rgba(255,255,255,0.88)', lineHeight: 1.7, fontStyle: 'italic', margin: 0 }}>
              "Mendukung ekosistem penelitian yang inovatif dan berdampak bagi masyarakat."
            </p>
          </div>

          <div style={{ position: 'relative', zIndex: 1, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['Proposal', 'Review', 'Laporan', 'Monitoring'].map(t => (
              <span key={t} style={{ fontSize: 11, fontWeight: 500, background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 20, padding: '4px 12px', color: 'rgba(255,255,255,0.7)' }}>
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* ── Right panel ── */}
        <div className="prpm-right">
          <div style={{ width: '100%', maxWidth: 400 }}>

            <div className="prpm-fade" style={{ textAlign: 'center', marginBottom: 28 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 50, height: 50, borderRadius: 14, background: 'linear-gradient(135deg,#1e3a6e,#3b6fd4)', marginBottom: 14 }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f5c842" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                </svg>
              </div>
              <h2 style={{ fontFamily: "'Lora',serif", fontSize: 22, fontWeight: 600, color: '#1a2540', margin: 0 }}>Selamat Datang</h2>
              <p style={{ fontSize: 13, color: '#7a8aaa', marginTop: 5 }}>Masuk ke akun LPPM Anda</p>
            </div>

            <div className="prpm-card prpm-fade">
              {error && (
                <div style={{ fontSize: 13, color: '#c0392b', background: '#fdf3f2', border: '1px solid #f5c0bc', borderRadius: 8, padding: '9px 12px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmit}>
                <div className="prpm-fade" style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#4a5568', marginBottom: 5, letterSpacing: '0.3px' }}>Alamat Email</label>
                  <input className="prpm-input" type="email" name="email" value={form.email} onChange={handleChange} required placeholder="nama@institusi.ac.id" />
                </div>
                <div className="prpm-fade" style={{ marginBottom: 22 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#4a5568', marginBottom: 5, letterSpacing: '0.3px' }}>Password</label>
                  <div style={{ position: 'relative' }}>
                    <input className="prpm-input" style={{ paddingRight: 42 }} type={showPwd ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} required placeholder="Masukkan password" />
                    <button type="button" className="prpm-eye" onClick={() => setShowPwd(v => !v)} tabIndex={-1}><EyeIcon open={showPwd} /></button>
                  </div>
                </div>
                <div className="prpm-fade">
                  <button type="submit" className="prpm-btn" disabled={loading}>
                    {loading
                      ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ animation: 'prpmSpin 0.8s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
                        Memproses...
                      </span>
                      : 'Masuk'}
                  </button>
                </div>
              </form>
            </div>

            <p className="prpm-fade" style={{ textAlign: 'center', fontSize: 13, color: '#7a8aaa', marginTop: 18 }}>
              Belum punya akun?{' '}
              <Link to="/register" className="prpm-link">Daftar Sekarang</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}