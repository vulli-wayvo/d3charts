import { updateProfile } from '@/app/(secure)/user/profile/actions';
import { useTheme as useNextTheme } from 'next-themes';

export default function useTheme() {
  const { theme, setTheme: setNextTheme } = useNextTheme();

  const setTheme = async (theme: string) => {
    setNextTheme(theme);
    await updateProfile('theme', theme as 'light' | 'dark' | 'system');
  };

  return { theme, setTheme };
}
