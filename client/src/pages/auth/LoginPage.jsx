import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button, Input } from '../../components/common';

const LoginPage = () => {
  const { login, isAuthenticated, user, getHomeRoute } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getHomeRoute(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate, getHomeRoute]);

  const validate = () => {
    const next = {};
    if (!email.trim()) next.email = 'Email wajib diisi.';
    if (!password) next.password = 'Password wajib diisi.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const loggedUser = await login(email.trim(), password);
      showToast(`Selamat datang, ${loggedUser.name}!`);
      navigate(getHomeRoute(loggedUser.role), { replace: true });
    } catch (err) {
      showToast(err.message || 'Login gagal. Periksa email dan password Anda.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.35rem' }}>
          <div className="brand-icon" style={{ width: 46, height: 46 }}>
            <Building2 size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 700 }}>KosControl</h1>
            <p className="text-muted" style={{ fontSize: '0.84rem' }}>
              Smart Boarding House Management
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <Input
            label="Email Akun"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@koscontrol.id"
            error={errors.email}
            required
          />
          <Input
            label="Password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password"
            error={errors.password}
            required
          />

          <Button type="submit" fullWidth size="lg" disabled={submitting}>
            <LogIn size={18} />
            {submitting ? 'Memproses Login...' : 'Masuk ke KosControl'}
          </Button>
        </form>

      </div>
    </div>
  );
};

export default LoginPage;
