import { useColorScheme } from 'react-native';

/** Hell oder dunkel, wie am Handy eingestellt. */
export const useScheme = (): 'light' | 'dark' => (useColorScheme() === 'dark' ? 'dark' : 'light');
