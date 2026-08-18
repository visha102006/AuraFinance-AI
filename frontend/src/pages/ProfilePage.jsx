import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import { User, Mail, Lock, Camera, Save, KeyRound, Bell, Shield } from 'lucide-react';

export const ProfilePage = () => {
  const { user, updateUserState } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');

  // Password state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Avatar file
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarMsg, setAvatarMsg] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileError('');
    try {
      const res = await apiRequest('/auth/profile', 'PUT', { name, email });
      if (res.success) {
        updateUserState(res.user);
        setProfileMsg('Profile details updated successfully!');
      }
    } catch (err) {
      setProfileError(err.message || 'Error updating profile.');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg('');
    setPasswordError('');
    try {
      const res = await apiRequest('/auth/change-password', 'PUT', { old_password: oldPassword, new_password: newPassword });
      if (res.success) {
        setPasswordMsg('Password updated successfully!');
        setOldPassword('');
        setNewPassword('');
      }
    } catch (err) {
      setPasswordError(err.message || 'Error changing password.');
    }
  };

  const handleAvatarUpload = async (e) => {
    e.preventDefault();
    if (!avatarFile) return;
    setAvatarMsg('');

    try {
      const formData = new FormData();
      formData.append('avatar', avatarFile);
      const res = await apiRequest('/auth/avatar', 'POST', formData, true);
      if (res.success) {
        updateUserState({ ...user, avatar_url: res.avatar_url });
        setAvatarMsg('Profile avatar updated!');
      }
    } catch (err) {
      alert(err.message || 'Error uploading avatar.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '4px' }}>User Account Profile</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Manage your personal credentials, profile picture, and security</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
        {/* Avatar & Info Card */}
        <div className="glass-card" style={{ padding: '28px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'relative', marginBottom: '16px' }}>
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt={user.name} style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--accent-primary)', boxShadow: 'var(--glow-shadow)' }} />
            ) : (
              <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '2.5rem', fontWeight: '800', boxShadow: 'var(--glow-shadow)' }}>
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
            )}
          </div>

          <h3 style={{ fontSize: '1.25rem', fontWeight: '800' }}>{user?.name}</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>{user?.email}</p>
          <span className="badge badge-normal" style={{ marginBottom: '20px' }}>
            {user?.role === 'admin' ? '🛡️ System Administrator' : 'Standard User Account'}
          </span>

          <form onSubmit={handleAvatarUpload} style={{ width: '100%', maxWidth: '280px' }}>
            {avatarMsg && <div style={{ fontSize: '0.8rem', color: 'var(--accent-emerald)', marginBottom: '8px' }}>{avatarMsg}</div>}
            <input
              type="file"
              accept="image/*"
              className="form-input"
              style={{ fontSize: '0.78rem', marginBottom: '8px' }}
              onChange={(e) => setAvatarFile(e.target.files[0])}
            />
            <button type="submit" className="btn btn-secondary btn-sm" style={{ width: '100%' }} disabled={!avatarFile}>
              <Camera size={14} /> Upload Avatar Photo
            </button>
          </form>
        </div>

        {/* Update Details Form */}
        <div className="glass-card" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <User size={20} color="var(--accent-primary)" /> Edit Account Information
          </h3>

          {profileMsg && <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(16,185,129,0.15)', color: 'var(--accent-emerald)', fontSize: '0.88rem', marginBottom: '16px' }}>{profileMsg}</div>}
          {profileError && <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(244,63,94,0.15)', color: 'var(--accent-rose)', fontSize: '0.88rem', marginBottom: '16px' }}>{profileError}</div>}

          <form onSubmit={handleUpdateProfile}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>
              <Save size={16} /> Save Profile Changes
            </button>
          </form>
        </div>
      </div>

      {/* Change Password Card */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <KeyRound size={20} color="var(--accent-amber)" /> Security & Password
        </h3>

        {passwordMsg && <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(16,185,129,0.15)', color: 'var(--accent-emerald)', fontSize: '0.88rem', marginBottom: '16px' }}>{passwordMsg}</div>}
        {passwordError && <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(244,63,94,0.15)', color: 'var(--accent-rose)', fontSize: '0.88rem', marginBottom: '16px' }}>{passwordError}</div>}

        <form onSubmit={handleChangePassword} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Current Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>New Password (min. 6 chars)</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-secondary">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
};
