import React, { useState } from 'react';
import { Eye, EyeOff, LockKeyhole, ShieldCheck, Smartphone } from 'lucide-react';
import { BRANDING_ASSETS } from '../assets/assetPaths';
import { Toast } from '../components/ui/Toast';
import { useApp } from '../hooks/useApp';

export function LoginPage() {
  const { login, toast } = useApp();
  const [momo, setMomo] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);

  const submit = e => {
    e.preventDefault();
    login(momo, password);
  };

  return (
    <div className="login-screen">
      <div className="login-art">
        <div className="city-glow" />
        <img className="login-logo" src={BRANDING_ASSETS.logo} alt="FiveM RP" />
        <div className="login-brand">
          <div className="brand-mark giant">V</div>
          <div className="eyebrow">LOS SANTOS ROLEPLAY</div>
          <h1>FiveM RP</h1>
          <h2>Hệ Thống Báo Cáo<br />Cống Hiến Tài Nguyên</h2>
          <p>Quản lý đóng góp tài nguyên server GTA V FiveM</p>
        </div>
        <div className="login-bottom">
          <span>LOS SANTOS</span>
          <small>COMMUNITY MANAGEMENT PLATFORM</small>
        </div>
      </div>

      <div className="login-side">
        <form className="login-card" onSubmit={submit}>
          <div className="login-icon"><ShieldCheck size={25} /></div>
          <div className="eyebrow">WELCOME BACK</div>
          <h2>Đăng Nhập Hệ Thống</h2>
          <p>Nhập Mã Momo và mật khẩu đã được Admin cấp để tiếp tục.</p>

          <label>Mã Momo</label>
          <div className="input-wrap">
            <Smartphone size={17} />
            <input
              required
              value={momo}
              onChange={e => setMomo(e.target.value)}
              placeholder="Nhập Mã Momo của bạn..."
            />
          </div>

          <label>Mật khẩu</label>
          <div className="input-wrap">
            <LockKeyhole size={17} />
            <input
              required
              type={show ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu..."
            />
            <button type="button" onClick={() => setShow(!show)}>
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <button className="btn btn-primary login-submit">ĐĂNG NHẬP <span>→</span></button>

          <div className="demo-box">
            <b>THÔNG TIN HỆ THỐNG</b>
            <small style={{ marginTop: 4 }}>
              Tài khoản thành viên do Admin server cấp. Liên hệ quản trị viên nếu bạn chưa có tài khoản hoặc quên mật khẩu.
            </small>
          </div>
        </form>
        <div className="login-copy">FIVEM CONTRIBUTION SYSTEM · v1.0</div>
      </div>

      <Toast message={toast} />
    </div>
  );
}
