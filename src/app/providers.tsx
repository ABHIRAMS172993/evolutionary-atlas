import React, { useEffect } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { useTreeStore } from '../store/treeStore';

interface ProvidersProps {
  children: React.ReactNode;
}

export const Providers: React.FC<ProvidersProps> = ({ children }) => {
  const theme = useTreeStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return <ReactFlowProvider>{children}</ReactFlowProvider>;
};
