import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { themes } from '../theme';

const LanguageSwitcher = () => {
  const { lang, setLang } = useLanguage();
  const { dark } = useTheme();
  const t = themes[dark ? 'dark' : 'light'];

  return (
    <button
      onClick={() => setLang(lang === 'en' ? 'fr' : 'en')}
      style={{
        background: t.bg,
        border: '0.5px solid ' + t.border,
        borderRadius: '8px',
        padding: '6px 10px',
        fontSize: '12px',
        cursor: 'pointer',
        color: t.textSecond,
      }}
    >
      {lang === 'en' ? '🇫🇷 FR' : '🇬🇧 EN'}
    </button>
  );
};

export default LanguageSwitcher;