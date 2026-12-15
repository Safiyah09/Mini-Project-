import React, { useState, useEffect, useCallback } from 'react';
import MedflowLoginView from '../../engines/E2_Pharmacy_Order_Dispatch/frontend/MedflowLoginView';
import Toast from '../../shared/common_components/Toast';
import DashboardContainer from '../../shared/common_components/dashboard/DashboardContainer';
import ErrorBoundary from '../../shared/common_components/ErrorBoundary';
import './dashboard.css';
import './App.css';

export default function App() {
  const [toasts, setToasts] = useState([]);
  const [session, setSession] = useState(null);

  // Load existing session on mount (prefer per-tab sessionStorage so multiple tabs don't collide)
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem('pharma_auth_session') || localStorage.getItem('pharma_auth_session');
      if (stored) {
        const parsed = JSON.parse(stored);
        let isExpired = false;
        if (parsed?.token && typeof parsed.token === 'string' && parsed.token.split('.').length === 3) {
          try {
            const payload = JSON.parse(atob(parsed.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            if (payload?.exp && payload.exp * 1000 <= Date.now()) {
              isExpired = true;
            }
          } catch {
            // Leave server to validate if payload cannot be decoded
          }
        }
        if (isExpired) {
          sessionStorage.removeItem('pharma_auth_session');
          localStorage.removeItem('pharma_auth_session');
        } else {
          setSession(parsed);
        }
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  // Automatically recover to login screen if an active session receives 401
  useEffect(() => {
    const onAuthExpired = () => {
      setSession(null);
      sessionStorage.removeItem('pharma_auth_session');
      localStorage.removeItem('pharma_auth_session');
      showToast('Session expired or invalid. Please sign in again.', 'error');
    };
    window.addEventListener('pharma-auth-expired', onAuthExpired);
    return () => window.removeEventListener('pharma-auth-expired', onAuthExpired);
  }, [showToast]);

  const handleAuthSuccess = (sessionData) => {
    setSession(sessionData);
    sessionStorage.setItem('pharma_auth_session', JSON.stringify(sessionData));
    localStorage.setItem('pharma_auth_session', JSON.stringify(sessionData));
  };

  const handleLogout = () => {
    setSession(null);
    sessionStorage.removeItem('pharma_auth_session');
    localStorage.removeItem('pharma_auth_session');
    showToast('You have been logged out successfully.', 'info');
  };

  // If user is authenticated, route immediately to their role-specific dashboard!
  if (session && session.user) {
    return (
      <ErrorBoundary onReset={handleLogout}>
        <DashboardContainer
          session={session}
          onLogout={handleLogout}
          showToast={showToast}
        />
        <Toast toasts={toasts} />
      </ErrorBoundary>
    );
  }

  // Render Medflow Modern Authentication Page Matching Reference Image 100%
  return (
    <ErrorBoundary>
      <MedflowLoginView
        onAuthSuccess={handleAuthSuccess}
        showToast={showToast}
      />
      <Toast toasts={toasts} />
    </ErrorBoundary>
  );
}
