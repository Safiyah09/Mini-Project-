import React, { useState } from 'react';
import { authService } from '../../../shared/common_services/api';

export default function MedflowLoginView({ onAuthSuccess, showToast }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanUser = identifier.trim();
    if (!cleanUser || !password) {
      showToast('Please enter both your email address/username and password.', 'error');
      return;
    }

    setLoading(true);

    // Support login with either email address or username
    const usernameCandidates = [cleanUser];
    if (cleanUser.includes('@')) {
      usernameCandidates.push(cleanUser.split('@')[0]);
    }

    try {
      let result = null;
      let systemType = null;
      let pharmacyId = null;

      // 1. Attempt Central Warehouse Login first
      for (const u of usernameCandidates) {
        try {
          const res = await authService.warehouseLogin(u, password);
          if (res && res.success) {
            result = res;
            systemType = 'WAREHOUSE';
            pharmacyId = null;
            break;
          }
        } catch {
          // Continue to next check
        }
      }

      // 2. If warehouse login did not match, attempt Pharmacy Branch Login
      if (!result || !result.success) {
        for (const u of usernameCandidates) {
          try {
            const res = await authService.pharmacyLogin(u, password, 'pharmacy');
            if (res && res.success) {
              result = res;
              systemType = 'PHARMACY';
              pharmacyId = 'pharmacy';
              break;
            }
          } catch {
            // Continue
          }
        }
      }

      // 3. Handle Successful Authentication & Auto-route based on Verified User Role
      if (result && result.success) {
        const user = result.data.user;
        const roleName = user?.role?.role_name || user?.role || 'USER';
        showToast(`Welcome back, ${user?.name || user?.username || 'User'} (${roleName})!`, 'success');
        onAuthSuccess({
          user: user,
          token: result.data.token,
          systemType,
          pharmacyId: systemType === 'PHARMACY' ? (pharmacyId || 'pharmacy') : null
        });
      } else {
        throw new Error('Invalid credentials. Please verify your email/username and password.');
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Invalid credentials or authentication error.';
      showToast(errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="medflow-login-page">
      <div className="medflow-login-container">
        <form onSubmit={handleSubmit} className="medflow-login-form" noValidate>
          {/* Header Branding */}
          <div className="login-header-branding" style={{ textAlign: 'center', marginBottom: '22px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '12px', background: '#fee2e2', color: '#dc2626', marginBottom: '10px' }}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v8M8 12h8" />
              </svg>
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }}>Welcome to PharmaSync</h2>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>Sign in with your organization credentials</p>
          </div>

          {/* Email / Username Input */}
          <div className="login-form-group">
            <label className="login-form-label" htmlFor="medflow-email">
              Email address or Username
            </label>
            <input
              id="medflow-email"
              type="text"
              className="login-form-input"
              placeholder="Username or email"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              autoComplete="username"
            />
          </div>

          {/* Password Input with Show/Hide toggle */}
          <div className="login-form-group">
            <div className="label-row">
              <label className="login-form-label" htmlFor="medflow-password">
                Password
              </label>
              <button
                type="button"
                className="show-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                tabIndex={0}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              id="medflow-password"
              type={showPassword ? 'text' : 'password'}
              className="login-form-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          {/* Continue to Workspace Primary Action Button */}
          <button
            type="submit"
            className="medflow-primary-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="btn-spinner" style={{ width: '18px', height: '18px', borderColor: '#ffffff', borderTopColor: 'transparent' }} />
            ) : (
              <>
                Continue to workspace{' '}
                <svg className="btn-arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </form>
      </div>

      <footer className="medflow-page-footer">
        <div className="footer-copyright">
          &copy; {new Date().getFullYear()} PharmaSync
        </div>
        <div className="footer-compliance">
          Pharmaceutical Supply &amp; Inventory Network
        </div>
      </footer>
    </div>
  );
}
