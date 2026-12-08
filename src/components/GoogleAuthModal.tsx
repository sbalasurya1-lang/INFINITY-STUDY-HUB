import React, { useState, useEffect, useRef } from 'react';
import { X, ShieldCheck, Mail, Sparkles, User, Camera, Upload, Trash2, Cloud, CheckCircle, RefreshCw, GraduationCap, Users, Building, MapPin } from 'lucide-react';
import { UserProfile } from '../types';
import { syncToCloudBackup } from '../lib/databaseSync';
import { useClass, AVAILABLE_CLASSES } from '../context/ClassContext';
import { useScrollLock } from '../hooks/useScrollLock';
import { COUNTRIES_DATA, DEFAULT_COUNTRY, DEFAULT_STATE, DEFAULT_DISTRICT } from '../data/regionalData';
import { showToast } from '../lib/emailUtils';
import { signInWithGoogle } from '../lib/googleSignIn';

interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (profile: UserProfile) => void;
  currentUser?: UserProfile;
}

export const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({
  isOpen,
  onClose,
  onLogin,
  currentUser,
}) => {
  const { selectedClass, setSelectedClass } = useClass();
  const [emailInput, setEmailInput] = useState(currentUser?.email || '');
  const [nameInput, setNameInput] = useState(currentUser?.name || '');
  const [gradeInput, setGradeInput] = useState(currentUser?.grade || selectedClass || 'Class 10');
  const [countryInput, setCountryInput] = useState(currentUser?.country || DEFAULT_COUNTRY);
  const [stateInput, setStateInput] = useState(currentUser?.state || DEFAULT_STATE);
  const [districtInput, setDistrictInput] = useState(currentUser?.district || DEFAULT_DISTRICT);
  const [motherEmailInput, setMotherEmailInput] = useState(currentUser?.motherEmail || '');
  const [fatherEmailInput, setFatherEmailInput] = useState(currentUser?.fatherEmail || '');
  const [schoolInput, setSchoolInput] = useState(currentUser?.school || '');
  const [pictureInput, setPictureInput] = useState(currentUser?.picture || '');
  const [isSimulating, setIsSimulating] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [googleError, setGoogleError] = useState('');
  const [cloudBackupEnabled, setCloudBackupEnabled] = useState(true);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [cloudSyncSuccess, setCloudSyncSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useScrollLock(isOpen);

  // Computed state and district lists
  const currentCountryObj = COUNTRIES_DATA.find((c) => c.name === countryInput) || COUNTRIES_DATA[0];
  const availableStates = currentCountryObj?.states || [];
  const currentStateObj = availableStates.find((s) => s.name === stateInput) || availableStates[0];
  const availableDistricts = currentStateObj?.districts || [];

  const handleCountryChange = (newCountry: string) => {
    setCountryInput(newCountry);
    const countryObj = COUNTRIES_DATA.find((c) => c.name === newCountry);
    const firstState = countryObj?.states[0]?.name || '';
    setStateInput(firstState);
    const stateObj = countryObj?.states[0];
    const firstDistrict = stateObj?.districts[0] || '';
    setDistrictInput(firstDistrict);
  };

  const handleStateChange = (newState: string) => {
    setStateInput(newState);
    const stateObj = availableStates.find((s) => s.name === newState);
    const firstDistrict = stateObj?.districts[0] || '';
    setDistrictInput(firstDistrict);
  };

  useEffect(() => {
    if (isOpen) {
      setEmailInput(currentUser?.email || '');
      setNameInput(currentUser?.name || '');
      setGradeInput(currentUser?.grade || selectedClass || 'Class 10');
      setCountryInput(currentUser?.country || DEFAULT_COUNTRY);
      setStateInput(currentUser?.state || DEFAULT_STATE);
      setDistrictInput(currentUser?.district || DEFAULT_DISTRICT);
      setMotherEmailInput(currentUser?.motherEmail || '');
      setFatherEmailInput(currentUser?.fatherEmail || '');
      setSchoolInput(currentUser?.school || '');
      setPictureInput(currentUser?.picture || '');
      setCloudSyncSuccess(null);
    }
  }, [isOpen, currentUser, selectedClass]);

  const handleSyncToCloud = async () => {
    if (isSyncingCloud) return;
    setIsSyncingCloud(true);
    setCloudSyncSuccess(null);

    try {
      const result = await syncToCloudBackup({
        profile: {
          email: emailInput || motherEmailInput || currentUser?.email || 'student@infinitystudyhub.ai',
          name: nameInput || currentUser?.name || 'Student User',
          grade: gradeInput || selectedClass || 'Class 10',
          motherEmail: motherEmailInput,
          fatherEmail: fatherEmailInput,
          school: schoolInput,
          picture: pictureInput || currentUser?.picture,
          streak: currentUser?.streak || 1,
          xp: currentUser?.xp || 120,
          isSignedIn: true,
        },
      });

      if (result.success) {
        setCloudSyncSuccess('Backed up successfully ✓');
        setTimeout(() => {
          setCloudSyncSuccess(null);
        }, 4000);
      }
    } catch (e) {
      console.warn('Cloud sync error:', e);
    } finally {
      setIsSyncingCloud(false);
    }
  };

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('Image size should be less than 5MB', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPictureInput(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const primaryEmail = (emailInput || motherEmailInput).trim();
    if (!primaryEmail || !primaryEmail.includes('@')) {
      showToast('Please enter at least one valid email address.', 'info');
      return;
    }

    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
      localStorage.setItem('infinity_auth_chosen', 'true');
      localStorage.setItem('carmelites_auth_chosen', 'true');
      
      const finalGrade = gradeInput || selectedClass || 'Class 10';
      setSelectedClass(finalGrade);

      const finalPicture =
        pictureInput ||
        (primaryEmail.includes('@')
          ? `https://unavatar.io/${encodeURIComponent(primaryEmail)}`
          : `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(nameInput || 'Student')}`);

      const updatedProfile: UserProfile = {
        name: nameInput.trim() || primaryEmail.split('@')[0],
        studentClass: finalGrade,
        studentEmail: primaryEmail,
        motherEmail: motherEmailInput.trim() || primaryEmail,
        fatherEmail: fatherEmailInput.trim(),
        country: countryInput,
        state: stateInput,
        district: districtInput,
        email: primaryEmail,
        picture: finalPicture,
        grade: finalGrade,
        school: schoolInput.trim(),
        isSignedIn: true,
        onboarded: true,
        xp: currentUser?.xp || 100,
        streak: currentUser?.streak || 1,
      };

      localStorage.setItem('infinity_user_profile', JSON.stringify(updatedProfile));
      localStorage.setItem('infinity_selected_grade', finalGrade);

      onLogin(updatedProfile);
      onClose();
    }, 400);
  };

  const finishWithAccount = (email: string, name: string, picture: string) => {
    localStorage.setItem('infinity_auth_chosen', 'true');
    localStorage.setItem('carmelites_auth_chosen', 'true');
    const finalGrade = gradeInput || selectedClass || 'Class 10';
    setSelectedClass(finalGrade);
    const profile: UserProfile = {
      name: (name || nameInput).trim() || email.split('@')[0],
      studentClass: finalGrade,
      studentEmail: email,
      motherEmail: motherEmailInput.trim() || currentUser?.motherEmail || '',
      fatherEmail: fatherEmailInput.trim() || currentUser?.fatherEmail || '',
      country: countryInput,
      state: stateInput,
      district: districtInput,
      email,
      picture: picture || pictureInput || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name || email)}`,
      grade: finalGrade,
      school: schoolInput.trim(),
      isSignedIn: true,
      onboarded: true,
      xp: currentUser?.xp || 100,
      streak: currentUser?.streak || 1,
    };
    localStorage.setItem('infinity_user_profile', JSON.stringify(profile));
    localStorage.setItem('infinity_selected_grade', finalGrade);
    onLogin(profile);
    onClose();
  };

  const handleGoogleButton = async () => {
    if (googleBusy) return;
    setGoogleBusy(true);
    setGoogleError('');
    try {
      const acc = await signInWithGoogle();
      showToast(`Signed in as ${acc.email}`, 'success');
      finishWithAccount(acc.email, acc.name, acc.picture);
    } catch (e: any) {
      setGoogleError(e?.message || 'Google sign-in did not work.');
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleGuestSignIn = () => {
    localStorage.setItem('infinity_auth_chosen', 'true');
    localStorage.setItem('carmelites_auth_chosen', 'true');
    const finalGrade = gradeInput || selectedClass || 'Class 10';
    setSelectedClass(finalGrade);

    onLogin({
      name: nameInput.trim() || 'Student User',
      studentClass: finalGrade,
      studentEmail: 'student@infinitystudyhub.ai',
      motherEmail: 'mother@example.com',
      fatherEmail: '',
      country: countryInput,
      state: stateInput,
      district: districtInput,
      email: 'student@infinitystudyhub.ai',
      picture: pictureInput || `https://api.dicebear.com/7.x/bottts/svg?seed=GuestStudent`,
      grade: finalGrade,
      isSignedIn: true,
      onboarded: true,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-slate-900 border border-purple-500/40 rounded-2xl shadow-2xl p-6 text-white custom-scrollbar">
        {/* Background glow */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-600/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-purple-300 hover:text-white hover:bg-purple-900/40 rounded-full transition-colors"
          title="Close"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="flex flex-col items-center text-center mb-5">
          <div className="w-12 h-12 rounded-2xl bg-white p-2.5 shadow-lg flex items-center justify-center mb-3">
            {/* Google G logo */}
            <svg className="w-full h-full" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white">Sign in to Infinity Study Hub</h2>
          <p className="text-xs text-purple-300/80 mt-1">
            Sign in with your Google account, or fill in your details. Your notes, XP and reports are saved to your profile.
          </p>
        </div>

        {/* Real Google sign-in */}
        <button
          type="button"
          onClick={handleGoogleButton}
          disabled={googleBusy}
          className="w-full mb-2 h-12 rounded-xl bg-white text-slate-800 font-semibold text-sm flex items-center justify-center gap-3 shadow-lg hover:bg-slate-100 active:scale-[0.99] transition cursor-pointer disabled:opacity-70"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          {googleBusy ? 'Opening Google…' : 'Continue with Google'}
        </button>
        {googleError && <p role="alert" className="mb-2 text-xs text-amber-200 bg-amber-500/10 border border-amber-400/25 rounded-lg px-3 py-2">{googleError}</p>}
        <div className="flex items-center gap-3 my-3 text-[11px] text-purple-300/60"><span className="flex-1 h-px bg-purple-500/20" />or fill in your details<span className="flex-1 h-px bg-purple-500/20" /></div>

        {/* Profile Image Upload Area */}
        <div className="flex flex-col items-center mb-5">
          <div className="relative group">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-purple-600 via-indigo-500 to-amber-400 p-0.5 shadow-xl flex items-center justify-center overflow-hidden">
              {pictureInput || emailInput.includes('@') ? (
                <img
                  src={pictureInput || `https://unavatar.io/${encodeURIComponent(emailInput.trim())}`}
                  alt="Student Profile"
                  className="w-full h-full object-cover rounded-full"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(emailInput || 'student')}`;
                  }}
                />
              ) : (
                <div className="w-full h-full bg-[#162145] rounded-full flex flex-col items-center justify-center text-purple-300">
                  <User size={32} />
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 p-2 bg-purple-600 hover:bg-purple-500 text-white rounded-full shadow-lg border-2 border-[#0e152e] transition"
              title="Upload Student Photo"
            >
              <Camera size={14} />
            </button>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />

          <div className="flex items-center space-x-2 mt-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-xs text-purple-300 hover:text-white font-medium underline flex items-center space-x-1"
            >
              <Upload size={12} />
              <span>{pictureInput ? 'Change Profile Photo' : 'Upload Student Photo'}</span>
            </button>

            {pictureInput && (
              <button
                type="button"
                onClick={() => setPictureInput('')}
                className="text-xs text-red-400 hover:text-red-300 font-medium flex items-center space-x-0.5"
                title="Remove photo"
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleGoogleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-purple-200 mb-1">
              Student Full Name:
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Type your full name..."
              className="w-full bg-[#151f40] border border-purple-500/40 rounded-xl py-2.5 px-3.5 text-sm text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-purple-200 mb-1">
              Class / Grade:
            </label>
            <select
              value={gradeInput}
              onChange={(e) => setGradeInput(e.target.value)}
              className="w-full bg-[#151f40] border border-purple-500/40 rounded-xl py-2.5 px-3.5 text-sm text-white focus:outline-none focus:border-purple-400 font-medium"
            >
              {AVAILABLE_CLASSES.map((cls) => (
                <option key={cls} value={cls} className="bg-[#0e152e] text-white">
                  {cls}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-purple-200 mb-1">
              School Name (Optional):
            </label>
            <input
              type="text"
              value={schoolInput}
              onChange={(e) => setSchoolInput(e.target.value)}
              placeholder="e.g. Carmel Convent / DPS / KV..."
              className="w-full bg-[#151f40] border border-purple-500/40 rounded-xl py-2.5 px-3.5 text-sm text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-400"
            />
          </div>

          {/* Regional Location Selection */}
          <div className="p-3 bg-purple-950/50 rounded-xl border border-purple-800/50 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-amber-300">
              <span className="flex items-center gap-1.5">
                <Building size={14} className="text-amber-400" />
                Regional Location (For Regional News & Holiday Advisories)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] text-purple-300 font-medium mb-1">Country</label>
                <select
                  value={countryInput}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full bg-[#0e152e] border border-purple-600/50 rounded-lg py-1.5 px-2 text-xs text-white focus:outline-none focus:border-purple-400"
                >
                  {COUNTRIES_DATA.map((c) => (
                    <option key={c.code} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-purple-300 font-medium mb-1">State</label>
                <select
                  value={stateInput}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full bg-[#0e152e] border border-purple-600/50 rounded-lg py-1.5 px-2 text-xs text-white focus:outline-none focus:border-purple-400"
                >
                  {availableStates.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-purple-300 font-medium mb-1">District</label>
                <select
                  value={districtInput}
                  onChange={(e) => setDistrictInput(e.target.value)}
                  className="w-full bg-[#0e152e] border border-purple-600/50 rounded-lg py-1.5 px-2 text-xs text-white focus:outline-none focus:border-purple-400"
                >
                  {availableDistricts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="p-3 bg-purple-950/50 rounded-xl border border-purple-800/50 space-y-3">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-300">
              <Users size={14} className="text-amber-400" />
              <span>Parental Progress Report Emails</span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-purple-200 mb-1">
                Mother&apos;s Email (Primary Progress Target):
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 text-pink-400" size={14} />
                <input
                  type="email"
                  value={motherEmailInput || emailInput}
                  onChange={(e) => {
                    setMotherEmailInput(e.target.value);
                    setEmailInput(e.target.value);
                  }}
                  placeholder="mother@gmail.com"
                  className="w-full bg-[#0f1733] border border-purple-500/40 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-purple-400/40 focus:outline-none focus:border-purple-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-purple-200 mb-1">
                Father&apos;s Email (CC Progress Target):
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 text-blue-400" size={14} />
                <input
                  type="email"
                  value={fatherEmailInput}
                  onChange={(e) => setFatherEmailInput(e.target.value)}
                  placeholder="father@gmail.com"
                  className="w-full bg-[#0f1733] border border-purple-500/40 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-purple-400/40 focus:outline-none focus:border-purple-400"
                />
              </div>
            </div>
          </div>

          {/* Cloud Database Backup & Sync Section */}
          <div className="p-3 bg-purple-950/70 rounded-xl border border-purple-500/40 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Cloud size={16} className="text-purple-300" />
                <span className="text-xs font-bold text-white">Cloud Backup & Sync</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={cloudBackupEnabled}
                  onChange={(e) => setCloudBackupEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-8 h-4 bg-purple-900 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3.5 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
            </div>
            <p className="text-[10px] text-purple-300/80">
              Syncs Daily Goals, academic XP streaks, and Saved Notes to cloud storage.
            </p>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={handleSyncToCloud}
                disabled={isSyncingCloud}
                className="px-3 py-1.5 bg-purple-800/80 hover:bg-purple-700 active:scale-95 text-purple-100 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 border border-purple-500/40 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw size={12} className={isSyncingCloud ? 'animate-spin text-purple-300' : ''} />
                <span>{isSyncingCloud ? 'Syncing...' : 'Sync to Cloud'}</span>
              </button>

              {cloudSyncSuccess && (
                <div className="flex items-center space-x-1 text-emerald-400 text-xs font-bold animate-in fade-in">
                  <CheckCircle size={14} />
                  <span>{cloudSyncSuccess}</span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="submit"
              disabled={isSimulating}
              className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-purple-900/50 transition flex items-center justify-center space-x-2"
            >
              {isSimulating ? (
                <span className="flex items-center text-sm font-medium">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                  Saving Profile Details...
                </span>
              ) : (
                <>
                  <ShieldCheck size={18} />
                  <span>Save Student Profile & Connect Email</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleGuestSignIn}
              className="w-full bg-[#162145] hover:bg-purple-900/50 border border-purple-500/40 text-purple-200 hover:text-white font-medium py-2.5 px-4 rounded-xl transition flex items-center justify-center space-x-2 text-xs"
            >
              <User size={15} className="text-purple-300" />
              <span>Continue Without Gmail (Guest Mode)</span>
            </button>
          </div>
        </form>

        <div className="mt-4 text-center">
          <span className="text-[11px] text-purple-300/60 inline-flex items-center space-x-1">
            <Sparkles size={12} className="text-purple-400" />
            <span>Guaranteed Always 100% Free for Class 1 - 12 Students</span>
          </span>
        </div>
      </div>
    </div>
  );
};

