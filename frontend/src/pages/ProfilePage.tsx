import React, { useEffect, useRef, useState } from 'react';
import {
  User,
  KeyRound,
  Github,
  Linkedin,
  Phone,
  Save,
  Lock,
  Camera,
  Trash2,
  Globe,
  Wrench,
  Upload,
  CheckCircle2
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

/**
 * Center-crops and compresses an uploaded image file to a 256x256 portrait JPEG data URL
 * so profile pictures upload quickly and render crisply across all leaderboard/nav avatars.
 */
function cropPortraitToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [skills, setSkills] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ text: string; error?: boolean } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ text: string; error: boolean } | null>(null);

  useEffect(() => {
    api
      .get('/profile', { skipCache: true } as any)
      .then((res) => {
        const p = res.data.data;
        setProfile(p);
        setPhone(p.phone || p.phoneNumber || '');
        setBio(p.bio || '');
        setGithubUrl(p.githubUrl || '');
        setLinkedinUrl(p.linkedinUrl || '');
        setPortfolioUrl(p.portfolioUrl || '');
        setSkills(p.skills || '');
        setAvatarUrl(p.avatarUrl || '');
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const persistProfile = async (nextAvatarUrl: string) => {
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      await api.put('/profile', {
        phone,
        bio,
        githubUrl,
        linkedinUrl,
        portfolioUrl,
        skills,
        avatarUrl: nextAvatarUrl,
      });
      updateUser({ avatarUrl: nextAvatarUrl || undefined });
      window.dispatchEvent(new Event('refresh-leaderboard'));
      setProfileMsg({ text: 'Profile & portrait saved across portal and leaderboard.' });
      setTimeout(() => setProfileMsg(null), 3200);
    } catch {
      setProfileMsg({ text: 'Failed to update profile. Please try again.', error: true });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePortraitSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileMsg({ text: 'Please select a valid PNG, JPG, or WEBP image.', error: true });
      return;
    }
    try {
      const croppedDataUrl = await cropPortraitToDataUrl(file);
      setAvatarUrl(croppedDataUrl);
      await persistProfile(croppedDataUrl);
    } catch (err: any) {
      setProfileMsg({ text: err?.message || 'Could not process image.', error: true });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemovePortrait = async () => {
    setAvatarUrl('');
    await persistProfile('');
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistProfile(avatarUrl);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ text: 'New passwords do not match.', error: true });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMsg({ text: 'New password must be at least 6 characters.', error: true });
      return;
    }

    setSavingPassword(true);
    setPasswordMsg(null);
    try {
      await api.post('/auth/password-change', {
        currentPassword,
        newPassword,
      });
      setPasswordMsg({ text: 'Password successfully changed.', error: false });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordMsg(null), 3000);
    } catch (err: any) {
      setPasswordMsg({
        text: err.response?.data?.message || 'Incorrect current password.',
        error: true,
      });
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage message="Loading student records..." />;

  const displayName = profile?.fullName || user?.fullName || 'Student';
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white flex items-center gap-2.5">
          <User className="w-5 h-5 text-blue-400" />
          Student Profile &amp; Portrait
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Manage your profile portrait photo, verified batch credentials, portfolio links, and password.
        </p>
      </div>

      {/* Official Student Digital ID Card with Portrait Upload */}
      <div className="p-5 sm:p-7 rounded-2xl bg-[#111113] border border-[#1f1f24]">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Interactive Portrait Photo Uploader */}
          <div className="flex flex-col items-center gap-2.5 shrink-0">
            <div className="relative group">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  onError={() => setAvatarUrl('')}
                  className="w-24 h-24 rounded-2xl object-cover border border-[#2c2c35]"
                />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-[#18181d] border border-[#2a2a33] flex items-center justify-center text-slate-200 font-semibold text-2xl">
                  {initials || 'ST'}
                </div>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[11px] font-medium gap-1 cursor-pointer"
              >
                <Camera className="w-5 h-5" />
                <span>Change</span>
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handlePortraitSelect}
              className="hidden"
            />

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1 rounded-lg bg-[#18181d] hover:bg-[#222229] border border-[#282830] text-[11px] font-medium text-slate-200 flex items-center gap-1 transition-colors"
              >
                <Upload className="w-3 h-3 text-blue-400" />
                <span>Upload Photo</span>
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemovePortrait}
                  className="p-1.5 rounded-lg bg-[#18181d] hover:bg-rose-950/50 border border-[#282830] text-slate-400 hover:text-rose-400 transition-colors"
                  title="Remove portrait photo"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <div className="text-center sm:text-left flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-blue-600 text-white">
                ID: {profile?.studentIdNumber || user?.studentIdNumber || 'STU-2026'}
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-[#18181d] text-slate-300 border border-[#26262e]">
                {profile?.batchName || 'Active Batch 2026'}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-semibold text-white truncate">
              {displayName}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 truncate">
              {profile?.email || user?.email}
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-6 mt-4 pt-4 border-t border-[#1d1d22] text-xs">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-medium">Total Points</span>
                <strong className="text-sky-400 text-base font-semibold tabular-nums">
                  {profile?.totalPoints || 0} pts
                </strong>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-medium">Enrolled Tracks</span>
                <strong className="text-white font-medium">
                  {Array.isArray(profile?.enrolledCourses) && profile.enrolledCourses.length > 0
                    ? profile.enrolledCourses.join(', ')
                    : 'Engineering Portal Track'}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Details Edit Form */}
      <div className="p-5 sm:p-7 rounded-2xl bg-[#111113] border border-[#1f1f24] space-y-4">
        <h3 className="font-semibold text-sm sm:text-base text-white">
          Portrait URL, Skills &amp; Contact Information
        </h3>

        {profileMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-medium border flex items-center gap-2 ${
              profileMsg.error
                ? 'bg-rose-950/40 text-rose-300 border-rose-800/50'
                : 'bg-emerald-950/40 text-emerald-300 border-emerald-800/50'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{profileMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-300 mb-1.5">Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#16161a] border border-[#24242b] text-slate-200 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-300 mb-1.5">Portrait Image URL (or Upload Above)</label>
              <div className="relative">
                <Camera className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={avatarUrl.startsWith('data:') ? '' : avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder={avatarUrl.startsWith('data:') ? 'Custom uploaded portrait saved' : 'https://...'}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#16161a] border border-[#24242b] text-slate-200 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-300 mb-1.5">GitHub Profile URL</label>
              <div className="relative">
                <Github className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#16161a] border border-[#24242b] text-slate-200 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-300 mb-1.5">LinkedIn Profile URL</label>
              <div className="relative">
                <Linkedin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#16161a] border border-[#24242b] text-slate-200 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-300 mb-1.5">Portfolio URL</label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://yourportfolio.dev"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#16161a] border border-[#24242b] text-slate-200 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-300 mb-1.5">Technical Skills (Used in Resume Builder)</label>
              <div className="relative">
                <Wrench className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="Java, Spring Boot, MySQL, React"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#16161a] border border-[#24242b] text-slate-200 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-medium text-slate-300 mb-1.5">Personal Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={2}
                placeholder="Software developer interested in Java, Spring Boot, and full-stack architecture..."
                className="w-full px-4 py-2 rounded-xl bg-[#16161a] border border-[#24242b] text-slate-200 outline-none focus:border-blue-500 resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Security: Change Password Form */}
      <div className="p-5 sm:p-7 rounded-2xl bg-[#111113] border border-[#1f1f24] space-y-4">
        <h3 className="font-semibold text-sm sm:text-base text-white flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-blue-400" />
          Security &amp; Password Change
        </h3>

        {passwordMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-medium border ${
              passwordMsg.error
                ? 'bg-rose-950/50 text-rose-300 border-rose-800/50'
                : 'bg-emerald-950/50 text-emerald-300 border-emerald-800/50'
            }`}
          >
            {passwordMsg.text}
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-medium text-slate-300 mb-1.5">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-[#16161a] border border-[#24242b] text-slate-200 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-300 mb-1.5">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-[#16161a] border border-[#24242b] text-slate-200 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-300 mb-1.5">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-[#16161a] border border-[#24242b] text-slate-200 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingPassword}
              className="px-5 py-2.5 rounded-xl bg-[#18181d] hover:bg-[#222229] border border-[#282830] text-white font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{savingPassword ? 'Updating Password...' : 'Update Password'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
