import { createContext, useContext, useState, type ReactNode } from 'react';

interface OnboardingContextValue {
  open: boolean;
  step: number;
  openAbrir: () => void;
  closeAbrir: () => void;
  setStep: (step: number) => void;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  const openAbrir = () => {
    setStep(0);
    setOpen(true);
  };
  const closeAbrir = () => setOpen(false);

  return (
    <OnboardingContext.Provider value={{ open, step, openAbrir, closeAbrir, setStep }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used within OnboardingProvider');
  return ctx;
}
