import React, { useEffect, useState } from 'react';
import { LogOut, Save, KeyRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button, Input } from '../../components/common';

const ProfilePage = () => {
  const { user, refreshProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast('Nama minimal 2 karakter.', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      await api.updateProfile({ name: name.trim(), phone: phone.trim() });
      await refreshProfile();
      showToast('Profil berhasil diperbarui.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!currentPassword || newPassword.length < 6) {
      showToast('Isi password saat ini dan password baru minimal 6 karakter.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      await api.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      showToast('Password berhasil diubah.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Profil Akun Saya</h2>
          <p className="page-subtitle">Perbarui informasi kontak pribadi dan keamanan password.</p>
        </div>
        <Button variant="danger" onClick={handleLogout}>
          <LogOut size={16} />
          Keluar Aplikasi
        </Button>
      </div>

      <div className="two-col-grid">
        <section className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>
            Informasi Pribadi
          </h3>
          <form onSubmit={handleProfileSave}>
            <Input label="Email Akun" value={user?.email || ''} disabled />
            <Input
              label="Nama Lengkap"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Nomor Telepon / WhatsApp"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Button type="submit" disabled={savingProfile}>
              <Save size={16} />
              {savingProfile ? 'Menyimpan...' : 'Simpan Profil'}
            </Button>
          </form>
        </section>

        <section className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>
            Ubah Password
          </h3>
          <form onSubmit={handlePasswordChange}>
            <Input
              label="Password Saat Ini"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
            <Input
              label="Password Baru"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              required
            />
            <Button type="submit" variant="secondary" disabled={savingPassword}>
              <KeyRound size={16} />
              {savingPassword ? 'Memproses...' : 'Perbarui Password'}
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default ProfilePage;
