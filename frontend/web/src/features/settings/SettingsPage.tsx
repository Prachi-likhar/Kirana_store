import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { apiRequest } from '../../api/client';
import type { BusinessType, LanguageCode } from '../../api/types';
import { useAuth } from '../../auth/AuthProvider';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const LANG_OPTIONS: Array<{ code: LanguageCode; label: string }> = [
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'hinglish', label: 'Hinglish' },
  { code: 'en', label: 'English' },
  { code: 'mr', label: 'मराठी (Marathi)' },
  { code: 'gu', label: 'ગુજરાતી (Gujarati)' },
  { code: 'bn', label: 'বাংলা (Bengali)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
  { code: 'te', label: 'తెలుగు (Telugu)' },
];

const BUSINESS_TYPES: BusinessType[] = [
  'general',
  'kirana',
  'retail',
  'wholesale',
  'pharmacy',
  'apparel',
  'electronics',
  'hardware',
  'services',
];

export function SettingsPage() {
  const { i18n, t } = useTranslation();
  const { user, shop, refreshProfile } = useAuth();
  const [lang, setLang] = useState<LanguageCode>(user?.language || 'hi');
  const [bizType, setBizType] = useState<BusinessType>(shop?.businessType || 'general');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  async function saveLanguage(nextLang: LanguageCode) {
    setLang(nextLang);
    await i18n.changeLanguage(nextLang);
    await apiRequest('/me/language', {
      method: 'PATCH',
      body: JSON.stringify({ language: nextLang }),
    });
    await refreshProfile();
    setSavedMsg('Language updated.');
  }

  async function saveBusinessType() {
    await apiRequest('/settings', {
      method: 'PATCH',
      body: JSON.stringify({ businessType: bizType }),
    });
    await refreshProfile();
    setSavedMsg('Business profile updated.');
  }

  return (
    <div className="space-y-4">
      <Card title="Language / भाषा">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {LANG_OPTIONS.map((opt) => (
            <Button
              key={opt.code}
              variant={lang === opt.code ? 'primary' : 'secondary'}
              onClick={() => saveLanguage(opt.code)}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </Card>

      {user?.role === 'owner' && (
        <Card title="Business Vertical / व्यापार प्रकार">
          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={bizType}
              onChange={(e) => setBizType(e.target.value as BusinessType)}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3 text-base"
            >
              {BUSINESS_TYPES.map((b) => (
                <option key={b} value={b}>
                  {b.toUpperCase()}
                </option>
              ))}
            </select>
            <Button onClick={saveBusinessType}>{t('common.save')}</Button>
          </div>
        </Card>
      )}

      {savedMsg && <div className="text-sm font-medium text-emerald-700">{savedMsg}</div>}
    </div>
  );
}
