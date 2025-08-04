
import { createContext, useContext } from 'react';
import type { SuperheroTheme } from '../../../server/src/schema';

interface SuperheroThemeContextType {
  theme: SuperheroTheme | null;
}

const SuperheroThemeContext = createContext<SuperheroThemeContextType>({
  theme: null
});

interface SuperheroThemeProviderProps {
  theme: SuperheroTheme | null;
  children: React.ReactNode;
}

export function SuperheroThemeProvider({ theme, children }: SuperheroThemeProviderProps) {
  return (
    <SuperheroThemeContext.Provider value={{ theme }}>
      {children}
    </SuperheroThemeContext.Provider>
  );
}

// Export the hook from the same file to satisfy react-refresh rules
SuperheroThemeProvider.useTheme = () => {
  const context = useContext(SuperheroThemeContext);
  if (!context) {
    throw new Error('useSuperheroTheme must be used within SuperheroThemeProvider');
  }
  return context;
};
