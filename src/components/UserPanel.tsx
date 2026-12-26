import React, { useEffect, useRef, useState } from 'react';
import { createBackupText, parseBackupText } from '../data/backup';
import {
  Download,
  Moon,
  Plus,
  Printer,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AppState,
  Difficulty,
  ExamTrack,
  Question,
  SubjectId,
  UserProfile,
  UserRole,
  WatermarkStyle,
} from '../types';
import { EXAM_TRACK_INFO, SUBJECT_MAP, SUBJECTS } from '../data/topics';
import { AvatarDisplay } from './BrandMark';
import { NetRotaCornerSeal, NetRotaWatermark } from './NetRotaWatermark';
import studentAvatar from '../assets/images/netrota_student_avatar_1797769861274.jpg';
import type { CloudHistoryItem } from '../lib/cloudSyncProtocol';

interface UserPanelProps {
  state: AppState;
  allQuestions: Question[];
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onReviewQuestion: (id: string, status: 'approved' | 'rejected', aiChecklistConfirmed?: boolean) => void;
  onAddCustomQuestion: (q: Question) => void;
  onDeleteCustomQuestion: (id: string) => void;
  onImportState: (next: AppState) => void;
  onResetState: () => void;
  cloudConfigured: boolean;
  cloudUser: { email?: string | null; email_confirmed_at?: string | null } | null;
  cloudStatus: string;
  cloudRecovery: boolean;
  cloudBusy: boolean;
  onCloudSignIn: (email: string, password: string) => Promise<void>;
  onCloudSignUp: (email: string, password: string) => Promise<void>;
  onCloudResetPassword: (email: string) => Promise<void>;
  onCloudUpdatePassword: (password: string) => Promise<void>;
  onCloudSignOut: () => Promise<void>;
  onCloudSync: () => Promise<void>;
  onGetSyncHistory: () => Promise<CloudHistoryItem[]>;
  onRestoreSyncVersion: (version: number) => Promise<void>;
}

export const UserPanel: React.FC<UserPanelProps> = ({
  state,
  allQuestions,
  onUpdateProfile,
  onReviewQuestion,
  onAddCustomQuestion,
  onDeleteCustomQuestion,
  onImportState,
  onResetState,
  cloudConfigured,
  cloudUser,
  cloudStatus,
  cloudRecovery,
  cloudBusy,
  onCloudSignIn,
  onCloudSignUp,
  onCloudResetPassword,
  onCloudUpdatePassword,
  onCloudSignOut,
  onCloudSync,
  onGetSyncHistory,
  onRestoreSyncVersion,
}) => {
  const { profile, customQuestions } = state;
  const [activeTab, setActiveTab] = useState<'profil' | 'damga' | 'sorular' | 'veri'>('profil');
  const [statusMsg, setStatusMsg] = useState('');
  const [cloudEmail, setCloudEmail] = useState(profile.email);
  const [cloudPassword, setCloudPassword] = useState('');
  const [cloudFeedback, setCloudFeedback] = useState('');
  const [cloudHistory, setCloudHistory] = useState<CloudHistoryItem[]>([]);
  const [historyBusy, setHistoryBusy] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (activeTab !== 'veri' || !cloudUser) return;
    let active = true;
    setHistoryBusy(true);
    void onGetSyncHistory()
      .then((items) => { if (active) setCloudHistory(items); })
      .catch(() => { if (active) setCloudHistory([]); })
      .finally(() => { if (active) setHistoryBusy(false); });
    return () => { active = false; };
  }, [activeTab, cloudUser?.email, onGetSyncHistory]);

  // Custom Question form state
  const [qTrack, setQTrack] = useState<ExamTrack>(profile.targetExam);
  const [qSubject, setQSubject] = useState<SubjectId>('matematik');
  const [qTopic, setQTopic] = useState('');
  const [qOutcome, setQOutcome] = useState('');
  const [qSourceUrl, setQSourceUrl] = useState('');
  const [qDiff, setQDiff] = useState<Difficulty>('Orta');
  const [qStem, setQStem] = useState('');
  const [qOpts, setQOpts] = useState(['', '', '', '', '']);
  const [qCorrect, setQCorrect] = useState(0);
  const [qExp, setQExp] = useState('');
  const [aiReviewAcknowledgements, setAiReviewAcknowledgements] = useState<Record<string, boolean>>({});

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 3200);
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const optionEntries = qOpts
      .map((option, index) => ({ option: option.trim(), index }))
      .filter((entry) => Boolean(entry.option));
    const validOpts = optionEntries.map((entry) => entry.option);
    const correctIndex = optionEntries.findIndex((entry) => entry.index === qCorrect);
    const solutionSteps = qExp.split('\n').map((step) => step.trim()).filter(Boolean);
    if (!qStem.trim() || validOpts.length < 4 || correctIndex < 0 || !qOutcome.trim() || solutionSteps.length < 2) {
      showToast('Soru, en az 4 seçenek, doğru şık, kazanım ve en az 2 çözüm adımı zorunludur.');
      return;
    }
    const normalizedOptions = validOpts.map((option) => option.toLocaleLowerCase('tr-TR'));
    if (new Set(normalizedOptions).size !== normalizedOptions.length) {
      showToast('Aynı veya tekrar eden seçenekler kullanılamaz.');
      return;
    }
    if (!qSourceUrl.trim() || !/^https?:\/\//i.test(qSourceUrl.trim())) {
      showToast('Editör incelemesi için doğrulanabilir bir http:// veya https:// kaynak bağlantısı zorunludur.');
      return;
    }
    const duplicate = allQuestions.find((question) =>
      question.track === qTrack &&
      question.subject === qSubject &&
      question.stem.trim().toLocaleLowerCase('tr-TR') === qStem.trim().toLocaleLowerCase('tr-TR'),
    );
    if (duplicate) {
      showToast('Bu soru soru havuzunda zaten bulunuyor.');
      return;
    }
    const newQ: Question = {
      id: `q-custom-${Date.now()}`,
      track: qTrack,
      subject: qSubject,
      topicId: undefined,
      topicLabel: qTopic.trim() || 'Özel Soru',
      difficulty: qDiff,
      stem: qStem.trim(),
      options: validOpts,
      correctIndex,
      explanation: qExp.trim(),
      explanationSteps: solutionSteps,
      topicTags: [qTopic.trim() || 'Özel Soru'],
      learningOutcomes: [qOutcome.trim()],
      assessmentSkills: ['editör tarafından sınıflandırılacak'],
      hints: ['Soruda verilen bilgileri kazanımla ilişkilendirip istenen niceliği belirleyin.'],
      source: {
        title: qSourceUrl.trim() || 'Kaynak bilgisi girilmedi',
        publisher: 'Kullanıcı tarafından bildirilen kaynak',
        url: qSourceUrl.trim() || undefined,
        note: 'Editör kaynak erişilebilirliğini, özgünlüğü ve kazanımla uyumunu doğrulamalıdır.',
      },
      verification: {
        status: 'needs-review',
        note: 'Editörün doğru cevap, çözüm, kaynak ve kazanım kontrolü bekleniyor.',
      },
      reviewStatus: 'pending',
      isCustom: true,
    };
    onAddCustomQuestion(newQ);
    setQStem('');
    setQTopic('');
    setQOutcome('');
    setQSourceUrl('');
    setQOpts(['', '', '', '', '']);
    setQExp('');
    showToast('Soru editör kuyruğuna eklendi; onaylanana kadar öğrenci testlerinde görünmez.');
  };

  const handleCloudAuth = async (mode: 'signin' | 'signup') => {
    setCloudFeedback('');
    try {
      const email = cloudEmail.trim().toLowerCase();
      const minLength = mode === 'signup' ? 10 : 8;
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error('Geçerli bir e-posta adresi girin.');
      }
      if (cloudPassword.length < minLength) {
        throw new Error(`Parola en az ${minLength} karakter olmalıdır.`);
      }
      if (mode === 'signup' && (!/[a-z]/.test(cloudPassword) || !/[A-Z]/.test(cloudPassword) || !/[0-9]/.test(cloudPassword))) {
        throw new Error('Yeni parolada en az bir küçük harf, büyük harf ve rakam bulunmalı.');
      }
      if (mode === 'signin') await onCloudSignIn(email, cloudPassword);
      else await onCloudSignUp(email, cloudPassword);
      setCloudPassword('');
      if (mode === 'signup') setCloudFeedback('Hesap isteği alındı. E-posta doğrulaması istenirse gelen kutunuzu kontrol edin.');
    } catch (error) {
      const raw = error instanceof Error ? error.message : '';
      const friendly = /invalid login credentials/i.test(raw)
        ? 'E-posta veya parola hatalı. Bilgilerinizi kontrol edin.'
        : /email not confirmed/i.test(raw)
        ? 'E-posta adresiniz henüz doğrulanmamış. Gelen kutunuzdaki bağlantıyı kullanın.'
        : raw || 'Kimlik doğrulama başarısız.';
      setCloudFeedback(friendly);
    }
  };

  const handleCloudResetPassword = async () => {
    setCloudFeedback('');
    try {
      const email = cloudEmail.trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Parola yenileme bağlantısı için geçerli e-posta adresinizi girin.');
      await onCloudResetPassword(email);
      setCloudFeedback('Parola yenileme e-postası gönderme isteği tamamlandı. Güvenlik nedeniyle hesap varlığı hakkında ayrıca bilgi verilmez; gelen kutunuzu ve spam klasörünü kontrol edin.');
    } catch (error) {
      setCloudFeedback(error instanceof Error ? error.message : 'Parola yenileme isteği tamamlanamadı.');
    }
  };

  const handleCloudUpdatePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setCloudFeedback('');
    try {
      if (newPassword.length < 10) throw new Error('Yeni parola en az 10 karakter olmalıdır.');
      if (!/[a-z]/.test(newPassword) || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
        throw new Error('Parolada en az bir küçük harf, büyük harf ve rakam bulunmalı.');
      }
      if (newPassword !== confirmNewPassword) throw new Error('Parola ve parola tekrarı eşleşmiyor.');
      await onCloudUpdatePassword(newPassword);
      setNewPassword('');
      setConfirmNewPassword('');
      setCloudFeedback('Parolanız güncellendi.');
    } catch (error) {
      setCloudFeedback(error instanceof Error ? error.message : 'Parola güncellenemedi.');
    }
  };

  const handleCloudSignOut = async () => {
    setCloudFeedback('');
    try {
      await onCloudSignOut();
    } catch (error) {
      setCloudFeedback(error instanceof Error ? error.message : 'Oturum kapatılamadı.');
    }
  };

  const handleCloudSync = async () => {
    setCloudFeedback('');
    try {
      await onCloudSync();
    } catch (error) {
      setCloudFeedback(error instanceof Error ? error.message : 'Bulut eşitlemesi başarısız.');
    }
  };

  const handleExportJSON = () => {
    const blob = new Blob([createBackupText(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `netrota-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Sürümlü JSON yedeğiniz indirildi.');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseBackupText(String(reader.result ?? ''));
      if (parsed) {
        onImportState(parsed);
        showToast('Yedek dosyası başarıyla doğrulandı ve yüklendi.');
      } else {
        showToast('Yedek doğrulanamadı. Mevcut verileriniz değiştirilmedi.');
      }
    };
    reader.onerror = () => showToast('Yedek dosyası okunamadı. Mevcut verileriniz korundu.');
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 nr-animate-in">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Kullanıcı Paneli
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Profil bilgileri, rol görünümü, NetRota büyük N damga ayarları, soru bankası ve yedekleme
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto max-w-full">
          {([
            ['profil', 'Profil & Hedef'],
            ['damga', 'Damga Ayarı'],
            ['sorular', `Soru Ekle (${customQuestions.length})`],
            ['veri', 'Yedek & Rapor'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === key
                  ? 'bg-white dark:bg-[#111A2E] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 px-4 py-2.5 text-xs font-medium text-blue-800 dark:text-blue-200">
          {statusMsg}
        </div>
      )}

      {/* TAB: PROFIL & HEDEF */}
      {activeTab === 'profil' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
              <div className="flex items-center gap-4">
                <AvatarDisplay
                  fullName={profile.fullName}
                  usePhoto={profile.usePhotoAvatar}
                  photoSrc={studentAvatar}
                  sizeClass="w-16 h-16"
                />
                <div>
                  <div className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {profile.fullName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{profile.email}</div>
                  <button
                    onClick={() => onUpdateProfile({ usePhotoAvatar: !profile.usePhotoAvatar })}
                    className="mt-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    {profile.usePhotoAvatar ? 'Baş harf avatarına geç' : 'Fotoğraf avatarını kullan'}
                  </button>
                </div>
              </div>

              <button
                onClick={() => onUpdateProfile({ theme: profile.theme === 'dark' ? 'light' : 'dark' })}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                {profile.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {profile.theme === 'dark' ? 'Açık Tema' : 'Koyu Tema'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Ad Soyad</label>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) => onUpdateProfile({ fullName: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">E-posta</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => onUpdateProfile({ email: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Panel Rolü</label>
                <select
                  value={profile.role}
                  onChange={(e) => onUpdateProfile({ role: e.target.value as UserRole })}
                  className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                >
                  <option value="ogrenci">Öğrenci Paneli</option>
                  <option value="veli">Veli Takip Paneli</option>
                  <option value="koc">Koç / Eğitmen Paneli</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Hedef Sınav</label>
                <select
                  value={profile.targetExam}
                  onChange={(e) => onUpdateProfile({ targetExam: e.target.value as ExamTrack })}
                  className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                >
                  <option value="YKS-TYT">YKS — TYT</option>
                  <option value="YKS-AYT">YKS — AYT</option>
                  <option value="LGS">LGS</option>
                  <option value="KPSS">KPSS</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Hedef Okul / Bölüm
                </label>
                <input
                  type="text"
                  value={profile.targetSchool}
                  onChange={(e) => onUpdateProfile({ targetSchool: e.target.value })}
                  className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Hedef Net</label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={profile.targetNet}
                  onChange={(e) => onUpdateProfile({ targetNet: Number(e.target.value) })}
                  className="w-full text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Günlük Soru Hedefi</label>
                <input
                  type="number"
                  min={10}
                  max={500}
                  value={profile.dailyQuestionGoal}
                  onChange={(e) => onUpdateProfile({ dailyQuestionGoal: Number(e.target.value) })}
                  className="w-full text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Sınav Tarihi</label>
                <input
                  type="date"
                  value={profile.examDate}
                  onChange={(e) => onUpdateProfile({ examDate: e.target.value })}
                  className="w-full text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Hesap Özeti
            </h2>
            <dl className="space-y-3 text-sm divide-y divide-slate-100 dark:divide-slate-800">
              <div className="flex justify-between pt-1">
                <dt className="text-slate-500 dark:text-slate-400">Sınav Puanlama</dt>
                <dd className="font-medium text-slate-900 dark:text-white">
                  {EXAM_TRACK_INFO[profile.targetExam].label}
                </dd>
              </div>
              <div className="flex justify-between pt-3">
                <dt className="text-slate-500 dark:text-slate-400">Çözülen Test</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-white">
                  {state.completedTests.length}
                </dd>
              </div>
              <div className="flex justify-between pt-3">
                <dt className="text-slate-500 dark:text-slate-400">Kayıtlı Deneme</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-white">
                  {state.mockExams.length}
                </dd>
              </div>
              <div className="flex justify-between pt-3">
                <dt className="text-slate-500 dark:text-slate-400">Özel Sorularım</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-white">
                  {customQuestions.length}
                </dd>
              </div>
              <div className="flex justify-between pt-3">
                <dt className="text-slate-500 dark:text-slate-400">Kayıt Yeri</dt>
                <dd className="text-xs text-slate-600 dark:text-slate-300">Tarayıcı (GitHub Pages)</dd>
              </div>
            </dl>
          </aside>
        </div>
      )}

      {/* TAB: BIG-N DAMGA AYARI */}
      {activeTab === 'damga' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Testlerde NetRota Büyük N Damgası
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Çözüm ekranlarında ve yazdırılabilir PDF kitapçıklarda görünen resmi damga stilini seçin.
              </p>
            </div>

            <div className="space-y-2.5">
              {([
                ['tiled-pattern', 'Büyük N Mühür + Tekrarlayan NETROTA Deseni'],
                ['seal-center', 'Yalnızca Merkezi Büyük N Resmi Mührü'],
                ['corner-badge', 'Sağ Alt Köşe Büyük N Damgası'],
                ['off', 'Damgayı Gizle'],
              ] as [WatermarkStyle, string][]).map(([val, label]) => (
                <label
                  key={val}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    profile.watermarkStyle === val
                      ? 'border-blue-700 bg-blue-50/70 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="wm-style"
                    checked={profile.watermarkStyle === val}
                    onChange={() => onUpdateProfile({ watermarkStyle: val })}
                    className="accent-blue-700"
                  />
                  <span className="text-sm text-slate-800 dark:text-slate-100">{label}</span>
                </label>
              ))}
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-1.5">
                <span>Damga Görünürlük Yoğunluğu</span>
                <span className="font-mono tabular-nums font-semibold">
                  %{Math.round(profile.watermarkOpacity * 100)}
                </span>
              </div>
              <input
                type="range"
                min={0.04}
                max={0.22}
                step={0.01}
                value={profile.watermarkOpacity}
                onChange={(e) => onUpdateProfile({ watermarkOpacity: Number(e.target.value) })}
                className="w-full accent-blue-700 cursor-pointer"
              />
            </div>

            <label className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 cursor-pointer">
              <span className="text-sm text-slate-800 dark:text-slate-200">
                Köşede onaylı NETROTA mührünü göster
              </span>
              <input
                type="checkbox"
                checked={profile.showCornerSeal}
                onChange={(e) => onUpdateProfile({ showCornerSeal: e.target.checked })}
                className="w-4 h-4 accent-blue-700"
              />
            </label>
          </div>

          {/* Live preview sheet */}
          <div className="lg:col-span-7 relative overflow-hidden bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-8 min-h-[380px] flex flex-col justify-between">
            <NetRotaWatermark
              style={profile.watermarkStyle}
              opacity={profile.watermarkOpacity}
              code="NR-ÖRNEK"
            />
            <div className="relative z-10 flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  CANLI DAMGA ÖNİZLEME · {profile.targetExam}
                </div>
                <div className="font-display text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
                  NetRota Studio Örnek Test Kağıdı
                </div>
              </div>
              {profile.showCornerSeal && <NetRotaCornerSeal code="NR-ÖRNEK" compact />}
            </div>

            <div className="relative z-10 my-6 space-y-3">
              <p className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                Örnek Soru: f(x) = 2x + 5 olduğuna göre f(4) değeri aşağıdakilerden hangisidir?
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono text-slate-700 dark:text-slate-300">
                {['A) 9', 'B) 11', 'C) 13', 'D) 15', 'E) 17'].map((item) => (
                  <div
                    key={item}
                    className="border border-slate-200 dark:border-slate-700 rounded px-2.5 py-2 bg-white/75 dark:bg-slate-900/50"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <span>Bu ayar tüm test ve PDF çıktılarında geçerlidir.</span>
              <span className="font-bold tracking-widest text-blue-800 dark:text-blue-300">NETROTA</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB: ÖZEL SORU EKLEME */}
      {activeTab === 'sorular' && (
        <>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddQuestion}
            className="lg:col-span-7 bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Soru Bankasına Özel Soru Ekle
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Yeni soru önce editör kuyruğuna alınır. Kaynak, kazanım ve çözüm kontrol edilmeden öğrenci testlerine eklenmez.</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={qTrack}
                onChange={(e) => setQTrack(e.target.value as ExamTrack)}
                className="text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
              >
                <option value="YKS-TYT">YKS-TYT</option>
                <option value="YKS-AYT">YKS-AYT</option>
                <option value="LGS">LGS</option>
                <option value="KPSS">KPSS</option>
              </select>
              <select
                value={qSubject}
                onChange={(e) => setQSubject(e.target.value as SubjectId)}
                className="text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
              >
                {SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
              <select
                value={qDiff}
                onChange={(e) => setQDiff(e.target.value as Difficulty)}
                className="text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
              >
                <option value="Kolay">Kolay</option>
                <option value="Orta">Orta</option>
                <option value="Zor">Zor</option>
              </select>
            </div>
            <input
              type="text"
              value={qTopic}
              onChange={(e) => setQTopic(e.target.value)}
              placeholder="Konu başlığı (örn. Problemler)"
              className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
            />
            <input
              required
              type="text"
              value={qOutcome}
              onChange={(e) => setQOutcome(e.target.value)}
              placeholder="Ölçülen kazanım (ör. Yüzde verisini problem bağlamında yorumlar)"
              className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
            />
            <textarea
              required
              rows={3}
              value={qStem}
              onChange={(e) => setQStem(e.target.value)}
              placeholder="Soru metnini yazın..."
              className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
            />
            <div className="space-y-2">
              {qOpts.map((val, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correct-opt"
                    checked={qCorrect === idx}
                    onChange={() => setQCorrect(idx)}
                    className="accent-emerald-600"
                    title="Doğru şık"
                  />
                  <span className="font-mono text-xs font-semibold w-5 text-slate-600 dark:text-slate-300">
                    {['A', 'B', 'C', 'D', 'E'][idx]})
                  </span>
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => {
                      const next = [...qOpts];
                      next[idx] = e.target.value;
                      setQOpts(next);
                    }}
                    placeholder={`Seçenek ${['A', 'B', 'C', 'D', 'E'][idx]}${idx === 4 ? ' (opsiyonel)' : ''}`}
                    className="flex-1 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-slate-900 dark:text-white"
                  />
                </div>
              ))}
            </div>
            <textarea
              required
              rows={4}
              value={qExp}
              onChange={(e) => setQExp(e.target.value)}
              placeholder="Adım adım çözüm (en az 2 adım; her adımı ayrı satıra yazın)"
              className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
            />
            <input
              type="url"
              value={qSourceUrl}
              onChange={(e) => setQSourceUrl(e.target.value)}
              placeholder="Kaynak URL (editör onayı için zorunlu)"
              className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Soruyu Kaydet
            </button>
          </form>

          <div className="lg:col-span-5 bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Eklediğim Sorular ({customQuestions.length})
            </h2>
            {customQuestions.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Henüz özel soru eklenmedi. Eklediğiniz sorular Test Merkezi’nde otomatik görünür.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {customQuestions.map((q) => (
                  <div key={q.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {q.track} · {SUBJECT_MAP[q.subject].label} · {q.difficulty} · {q.reviewStatus === 'approved' ? 'Onaylandı' : q.reviewStatus === 'rejected' ? 'Reddedildi' : 'Editör bekliyor'}
                      </div>
                      <p className="text-xs text-slate-800 dark:text-slate-200 line-clamp-2 mt-0.5">
                        {q.stem}
                      </p>
                    </div>
                    <button
                      onClick={() => onDeleteCustomQuestion(q.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                      aria-label="Soruyu sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {profile.role === 'koc' && (
          <section className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Editör onay kuyruğu</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Kaynak ve çözüm kontrolü tamamlanmadan sorular öğrenci havuzuna eklenmez.</p>
              </div>
              <span className="text-xs font-mono text-slate-500">{allQuestions.filter((question) => question.reviewStatus === 'pending').length} bekleyen</span>
            </div>
            <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200">
              Güvenlik notu: Bu, uygulama içi editör görünümüdür. Rol seçimi mevcut istemci profilinden yapılır; merkezi sunucu yetkilendirmesi yerine geçmez.
            </div>
            {allQuestions.filter((question) => question.reviewStatus === 'pending').length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">Onay bekleyen soru yok.</p>
            ) : (
              <div className="space-y-3">
                {allQuestions.filter((question) => question.reviewStatus === 'pending').map((question) => (
                  <article key={question.id} className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-2">
                    <div className="text-[11px] font-mono text-slate-500">{question.id} · {question.track} · {SUBJECT_MAP[question.subject].label} · {question.difficulty}</div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{question.stem}</p>
                    <div className="text-xs text-slate-600 dark:text-slate-300">Kazanım: {(question.learningOutcomes ?? []).join(' / ') || 'Eksik'}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">Kaynak: {question.source?.url ? <a href={question.source.url} target="_blank" rel="noreferrer" className="underline">{question.source.title}</a> : question.source?.title ?? 'Eksik'}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">Doğrulama: {question.verification?.note ?? 'Kayıt yok'}</div>
                    <div className="flex flex-wrap gap-2">
                    {question.aiGenerated && (
                      <label className="flex items-start gap-2 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/20 p-3 text-xs text-amber-900 dark:text-amber-200">
                        <input
                          type="checkbox"
                          checked={Boolean(aiReviewAcknowledgements[question.id])}
                          onChange={(event) => setAiReviewAcknowledgements((previous) => ({ ...previous, [question.id]: event.target.checked }))}
                          className="mt-0.5"
                        />
                        <span>Doğru cevabı, çözüm adımlarını, kazanımı ve özgünlüğü yapay zekâdan bağımsız olarak kontrol ettim.</span>
                      </label>
                    )}
                      <button type="button" onClick={() => onReviewQuestion(question.id, 'approved', question.aiGenerated ? Boolean(aiReviewAcknowledgements[question.id]) : false)} disabled={(!question.aiGenerated && !question.source?.url) || (question.aiGenerated && !aiReviewAcknowledgements[question.id]) || !question.source?.publisher || !question.source?.note || !question.explanation?.trim() || !question.learningOutcomes?.length || (question.explanationSteps?.length ?? 0) < 2} className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold disabled:opacity-40">Onayla ve yayımla</button>
                      <button type="button" onClick={() => onReviewQuestion(question.id, 'rejected')} className="px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold">Reddet</button>
                    </div>
                    <p className="text-[10px] text-slate-500">AI taslaklarında eğitmenin bağımsız cevap, çözüm, kazanım ve özgünlük kontrolü zorunludur. AI kontrolü bağımsız doğrulama yerine geçmez.</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
        </>
      )}

      {/* TAB: VERİ YEDEKLEME & KARNE */}
      {activeTab === 'veri' && (
        <div className="space-y-6">
          <section className="no-print bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-display text-base font-semibold text-slate-900 dark:text-white">Supabase Bulut Yedekleme</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Çalışma ilerlemeniz, denemeleriniz, notlarınız ve özel sorularınız hesabınızla eşitlenir.</p>
              </div>
              <span className="text-[11px] font-mono rounded-full px-2.5 py-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">Güvenli kullanıcı alanı</span>
            </div>
            {!cloudConfigured ? (
              <p className="text-sm text-amber-700 dark:text-amber-300">Hesap servisi yapılandırılmamış. Yerel çalışma ve cihaz içi kayıt kullanılabilir.</p>
            ) : cloudUser ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/20 p-4">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{cloudUser.email || 'NetRota hesabı'}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      {cloudUser.email_confirmed_at ? 'E-posta doğrulandı' : 'E-posta doğrulaması bekleniyor'} · Kişisel bulut alanı
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={cloudBusy} onClick={handleCloudSync} className="px-3 py-2 text-xs font-semibold rounded-lg bg-blue-700 text-white disabled:opacity-50">{cloudBusy ? 'İşleniyor…' : 'Şimdi eşitle'}</button>
                    <button type="button" disabled={cloudBusy} onClick={handleCloudSignOut} className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-50">Güvenli çıkış</button>
                  </div>
                </div>

                <form onSubmit={handleCloudUpdatePassword} className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <div className="sm:col-span-2">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{cloudRecovery ? 'Yeni parola belirleyin' : 'Hesap parolasını güncelle'}</div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">En az 10 karakter; küçük harf, büyük harf ve rakam içermeli.</p>
                  </div>
                  <label className="text-xs text-slate-600 dark:text-slate-300">
                    Yeni parola
                    <input type="password" autoComplete="new-password" required minLength={10} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white" />
                  </label>
                  <label className="text-xs text-slate-600 dark:text-slate-300">
                    Yeni parola (tekrar)
                    <input type="password" autoComplete="new-password" required minLength={10} value={confirmNewPassword} onChange={(event) => setConfirmNewPassword(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white" />
                  </label>
                  <div className="sm:col-span-2">
                    <button type="submit" disabled={cloudBusy} className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 disabled:opacity-50">Parolayı güncelle</button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="max-w-2xl space-y-4">
                <div className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 p-1 w-fit">
                  <button type="button" onClick={() => setAuthMode('signin')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${authMode === 'signin' ? 'bg-white dark:bg-[#182338] text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>Giriş</button>
                  <button type="button" onClick={() => setAuthMode('signup')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${authMode === 'signup' ? 'bg-white dark:bg-[#182338] text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>Hesap oluştur</button>
                </div>
                <form onSubmit={(event) => { event.preventDefault(); void handleCloudAuth(authMode); }} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="text-xs text-slate-600 dark:text-slate-300 sm:col-span-2">
                    E-posta adresi
                    <input type="email" autoComplete="email" inputMode="email" required value={cloudEmail} onChange={(event) => setCloudEmail(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-white" placeholder="ornek@eposta.com" />
                  </label>
                  <label className="text-xs text-slate-600 dark:text-slate-300 sm:col-span-2">
                    Parola
                    <input type={showPassword ? 'text' : 'password'} autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'} required minLength={authMode === 'signup' ? 10 : 8} value={cloudPassword} onChange={(event) => setCloudPassword(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-white" placeholder={authMode === 'signup' ? 'En az 10 karakter' : 'Parolanız'} />
                  </label>
                  <div className="sm:col-span-2 flex items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} className="accent-blue-700" /> Parolayı göster
                    </label>
                    {authMode === 'signin' && <button type="button" onClick={handleCloudResetPassword} disabled={cloudBusy} className="text-xs font-medium text-blue-700 dark:text-blue-300 hover:underline">Parolamı unuttum</button>}
                  </div>
                  {authMode === 'signup' && (
                    <div className="sm:col-span-2 rounded-lg bg-slate-50 dark:bg-slate-900 p-3">
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mb-2">Hesap güvenliği kontrolü</div>
                      <div className="grid grid-cols-3 gap-2 text-[10px]">
                        <span className={`rounded-md px-2 py-1 ${cloudPassword.length >= 10 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-slate-200 text-slate-500 dark:bg-slate-800'}`}>10+ karakter</span>
                        <span className={`rounded-md px-2 py-1 ${/[a-z]/.test(cloudPassword) ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-slate-200 text-slate-500 dark:bg-slate-800'}`}>Küçük harf</span>
                        <span className={`rounded-md px-2 py-1 ${/[A-Z]/.test(cloudPassword) ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-slate-200 text-slate-500 dark:bg-slate-800'}`}>Büyük harf</span>
                        <span className={`rounded-md px-2 py-1 ${/[0-9]/.test(cloudPassword) ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-slate-200 text-slate-500 dark:bg-slate-800'}`}>Rakam</span>
                      </div>
                    </div>
                  )}
                  <div className="sm:col-span-2">
                    <button type="submit" disabled={cloudBusy} className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50">{cloudBusy ? 'İşleniyor…' : authMode === 'signin' ? 'Hesabıma gir' : 'Ücretsiz hesap oluştur'}</button>
                  </div>
                </form>
              </div>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400" aria-live="polite">{cloudStatus}</p>
            {cloudFeedback && <p className="text-xs text-blue-700 dark:text-blue-300" role="status">{cloudFeedback}</p>}
            {cloudUser && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Bulut işlem geçmişi</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Son 25 kayıt. Geri yükleme, geçmişi silmeden yeni bir sürüm oluşturur.</p>
                  </div>
                  <button type="button" disabled={historyBusy || cloudBusy} onClick={() => {
                    setHistoryBusy(true);
                    void onGetSyncHistory().then(setCloudHistory).catch((error: unknown) => {
                      setCloudFeedback(error instanceof Error ? error.message : 'Geçmiş yüklenemedi.');
                    }).finally(() => setHistoryBusy(false));
                  }} className="text-xs font-medium text-blue-700 dark:text-blue-300 disabled:opacity-50">Yenile</button>
                </div>
                {historyBusy ? (
                  <p className="text-xs text-slate-500">Geçmiş yükleniyor…</p>
                ) : cloudHistory.length === 0 ? (
                  <p className="text-xs text-slate-500">Henüz sürüm geçmişi bulunmuyor.</p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {cloudHistory.map((item) => (
                      <div key={item.version} className="flex flex-wrap items-center justify-between gap-2 py-2">
                        <div>
                          <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">Sürüm {item.version}</div>
                          <div className="text-[10px] text-slate-500">{new Date(item.created_at).toLocaleString('tr-TR')} · {item.device_id}</div>
                        </div>
                        <button type="button" disabled={cloudBusy} onClick={() => {
                          if (!window.confirm(`Sürüm ${item.version} geri yüklensin mi? Mevcut veriler geçmişte korunur.`)) return;
                          void onRestoreSyncVersion(item.version).then(() => {
                            setCloudFeedback(`Sürüm ${item.version} yeni sürüm olarak geri yüklendi.`);
                            return onGetSyncHistory().then(setCloudHistory);
                          }).catch((error: unknown) => {
                            setCloudFeedback(error instanceof Error ? error.message : 'Geri yükleme başarısız.');
                          });
                        }} className="px-2.5 py-1.5 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-50">Bu sürümü geri yükle</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <p className="text-[11px] text-slate-400 dark:text-slate-500">Giriş yapmadan uygulamayı bu cihazda kullanabilirsiniz. Hesap açtığınızda ilerlemeniz kişisel alanınızda eşitlenir; hesabınızın verileri diğer kullanıcılardan ayrıdır.</p>
          </section>
          <div className="no-print grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={handleExportJSON}
              className="text-left bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-blue-600/50 transition-colors space-y-2 cursor-pointer"
            >
              <Download className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Yedeği İndir (JSON)
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Profil, denemeler, notlar ve özel soruların tam yedeği
              </p>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-left bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-blue-600/50 transition-colors space-y-2 cursor-pointer"
            >
              <Upload className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
              <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Yedekten Geri Yükle
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daha önce indirdiğiniz JSON dosyasını içe aktarın
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportJSON}
                className="hidden"
              />
            </button>

            <button
              onClick={() => {
                onResetState();
                showToast('Başlangıç ayarları geri yüklendi.');
              }}
              className="text-left bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-rose-500/50 transition-colors space-y-2 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5 text-rose-600 dark:text-rose-400" />
              <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Varsayılan Veriye Sıfırla
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tüm değişiklikleri sıfırlayıp başlangıç verisini yükler
              </p>
            </button>
          </div>

          {/* Printable Student Report Card with NetRota Big-N Seal */}
          <div className="print-sheet relative overflow-hidden bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
            <NetRotaWatermark style="seal-center" opacity={0.07} code="KARNE" />
            <div className="relative z-10 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <div className="text-xs font-mono text-blue-700 dark:text-blue-400">
                    NETROTA STUDIO · ÖĞRENCİ GELİŞİM RAPORU
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white mt-1">
                    {profile.fullName}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {profile.targetExam} · {profile.targetSchool} · {new Date().toLocaleDateString('tr-TR')}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <NetRotaCornerSeal code="ONAYLI" compact />
                  <button
                    onClick={() => window.print()}
                    className="no-print inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white cursor-pointer"
                  >
                    <Printer className="w-4 h-4" /> Yazdır
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Son Deneme Neti</div>
                  <div className="font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-white">
                    {state.mockExams[state.mockExams.length - 1]?.totalNet ?? 0}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Hedef Net</div>
                  <div className="font-mono text-xl font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                    {profile.targetNet}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Tamamlanan Test</div>
                  <div className="font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-white">
                    {state.completedTests.length}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Toplam Süre</div>
                  <div className="font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-white">
                    {Math.round(profile.totalStudyMinutes / 60)} sa
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
