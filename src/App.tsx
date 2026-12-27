import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { DashboardPage } from './pages/DashboardPage';
import { LiveMonitoringPage } from './pages/LiveMonitoringPage';
import { PredictiveMaintenancePage } from './pages/PredictiveMaintenancePage';
import { AlertsPage } from './pages/AlertsPage';
import { DeviceSettingsPage } from './pages/DeviceSettingsPage';
import { MaintenanceRecordsPage } from './pages/MaintenanceRecordsPage';
import { ProjectInfoPage } from './pages/ProjectInfoPage';
import { SubstationsPage } from './pages/SubstationsPage';
import { LoginPage } from './pages/LoginPage';
import { useJointStore } from './store/useJointStore';
import { initNativeMobile, updateNativeStatusBar } from './lib/capacitor';

export const App: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { initStore, isDarkMode, currentUser } = useJointStore();

  useEffect(() => {
    // Set initial dark mode class
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    // Update native mobile status bar if on Android/iOS
    updateNativeStatusBar(isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    // Initialize Zustand store and start telemetry ingestion
    initStore();
    // Initialize native mobile splash screen and theme
    initNativeMobile(isDarkMode);
  }, [initStore]);

  if (!currentUser) {
    return <LoginPage />;
  }

  return (
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="min-h-screen bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors selection:bg-copper-500 selection:text-white">
        <Header onToggleSidebar={() => setIsSidebarOpen(prev => !prev)} />

        <div className="flex-1 flex overflow-hidden relative">
          <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

          <main className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-7xl mx-auto w-full smooth-scroll">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/live" element={<LiveMonitoringPage />} />
              <Route path="/substations" element={<SubstationsPage />} />
              <Route path="/predictive" element={<PredictiveMaintenancePage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/settings" element={<DeviceSettingsPage />} />
              <Route path="/records" element={<MaintenanceRecordsPage />} />
              <Route path="/info" element={<ProjectInfoPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>

        {/* Thumb-friendly Mobile Bottom Navigation */}
        <MobileBottomNav onOpenMenu={() => setIsSidebarOpen(true)} />
      </div>
    </HashRouter>
  );
};

export default App;
