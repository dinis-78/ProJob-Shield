
import React from 'react';
import AppLayout from '@/components/AppLayout';
import { AppProvider } from '@/contexts/AppContext';
import { I18nProvider } from '@/i18n/I18nContext';

const Index: React.FC = () => {
  return (
    <I18nProvider>
      <AppProvider>
        <AppLayout />
      </AppProvider>
    </I18nProvider>
  );
};

export default Index;
