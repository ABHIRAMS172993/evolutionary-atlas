import React from 'react';
import { MainLayout } from '../components/layout/MainLayout';
import { Providers } from './providers';

export const App: React.FC = () => {
  return (
    <Providers>
      <MainLayout />
    </Providers>
  );
};

export default App;
