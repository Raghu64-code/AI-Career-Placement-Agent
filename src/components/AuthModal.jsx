import { useState, useEffect } from "react";
import { authApi, setStoredToken } from "../services/api";

function AuthModal({ isOpen, onClose, onAuthSuccess, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'verify' | 'forgot' | 'reset'

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");

  // Password visibility toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Feedback states
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [emailConfigNote, setEmailConfigNote] = useState("");

  // Resend OTP countdown timer
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  if (!isOpen) return null;

  const resetFormFeedback = () => {
    setErrorMessage("");
    setSuccessMessage("");
    setEmailConfigNote("");
  };

  // Switch to OTP verification view
  const promptVerification = (targetEmail, customNotice) => {
    setEmail(targetEmail);
    setMode("verify");
    setOtp("");
    setCooldown(60);
    if (customNotice) {
      setEmailConfigNote(customNotice);
    }
  };

  // 1. Handle Login
  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return; // Prevent duplicate concurrent submissions
    resetFormFeedback();
    setLoading(true);

    try {
      const res = await authApi.login({ email, password });
      if (res.token) setStoredToken(res.token);
      setSuccessMessage("Logged in successfully! Redirecting to workspace...");
      setTimeout(() => {
        onAuthSuccess(res.user);
        onClose();
      }, 650);
    } catch (err) {
      if (err.data?.isUnverified) {
        promptVerification(
          email,
          "Your Gmail address is not yet verified. An OTP has been dispatched to your inbox."
        );
      } else if (err.isTimeout) {
        setErrorMessage(
          "⏱️ Connection timed out. The database response took too long. If you are on college/institutional Wi-Fi, please try again."
        );
      } else if (err.isDbUnavailable || err.status === 503) {
        setErrorMessage(
          "⚠️ Database connection is temporarily restricted. If connecting via campus Wi-Fi, port 27017 or DNS SRV may be blocked by firewall. Please retry or test via personal hotspot."
        );
      } else if (err.isOffline) {
        setErrorMessage(
          "🌐 Cannot connect to backend server. Please verify your internet connection or that port 5000 is active."
        );
      } else {
        setErrorMessage(err.message || "Failed to log in. Please check your credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  // 2. Handle Registration (strictly @gmail.com)
  const handleRegister = async (e) => {
    e.preventDefault();
    resetFormFeedback();

    if (!email.trim().toLowerCase().endsWith("@gmail.com")) {
      setErrorMessage("Registration strictly requires a personal @gmail.com address.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await authApi.register({
        name,
        email,
        password,
        confirmPassword,
      });

      setSuccessMessage(res.message || "Registration successful! A verification code has been dispatched to your Gmail.");
      promptVerification(email);
    } catch (err) {
      setErrorMessage(err.message || "Registration failed. Please check your information and try again.");
    } finally {
      setLoading(false);
    }
  };

  // 3. Handle Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    resetFormFeedback();

    if (!otp.trim() || otp.trim().length !== 6) {
      setErrorMessage("Please enter the complete 6-digit OTP code.");
      return;
    }

    setLoading(true);

    try {
      const res = await authApi.verifyEmail({ email, otp: otp.trim() });
      if (res.token) setStoredToken(res.token);
      setSuccessMessage("Email verified successfully! Welcome to CareerPilot.");
      setTimeout(() => {
        onAuthSuccess(res.user);
        onClose();
      }, 900);
    } catch (err) {
      setErrorMessage(err.message || "Invalid or expired OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // 4. Handle Resend OTP
  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    resetFormFeedback();
    setLoading(true);

    try {
      const res = await authApi.resendVerification({ email });
      setSuccessMessage(res.message || "A fresh 6-digit verification code has been dispatched to your Gmail.");
      setCooldown(60);
    } catch (err) {
      setErrorMessage(err.message || "Could not resend verification code. Please try again shortly.");
    } finally {
      setLoading(false);
    }
  };

  // 5. Handle Forgot Password
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    resetFormFeedback();

    if (!email.trim()) {
      setErrorMessage("Please enter your registered Gmail address.");
      return;
    }

    setLoading(true);

    try {
      const res = await authApi.forgotPassword({ email });
      setSuccessMessage(
        res.message || "If that Gmail is registered, a password reset code has been sent."
      );
      setMode("reset");
    } catch (err) {
      setErrorMessage(err.message || "Request failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // 6. Handle Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    resetFormFeedback();

    if (!resetToken.trim()) {
      setErrorMessage("Please enter the password reset token from your email.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("New password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("New passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await authApi.resetPassword({
        email,
        token: resetToken.trim(),
        newPassword: password,
        confirmPassword,
      });

      if (res.token) setStoredToken(res.token);
      setSuccessMessage("Password reset successfully! Logging you in...");
      setTimeout(() => {
        onAuthSuccess(res.user);
        onClose();
      }, 900);
    } catch (err) {
      setErrorMessage(err.message || "Password reset failed. Invalid or expired token.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="auth-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="auth-close-btn"
          onClick={onClose}
          aria-label="Close authentication modal"
        >
          ✕
        </button>

        <div className="auth-header">
          <div className="auth-brand-badge">CP</div>
          <h3>CareerPilot Account</h3>
          <p>
            {mode === "login" && "Sign in to access your saved profile, roadmap, and recommendations"}
            {mode === "register" && "Create your verified student account (@gmail.com required)"}
            {mode === "verify" && "Enter the 6-digit verification OTP sent to your Gmail"}
            {mode === "forgot" && "Recover your CareerPilot account credentials"}
            {mode === "reset" && "Set a new secure password for your account"}
          </p>
        </div>

        {/* Feedback alerts */}
        {errorMessage && (
          <div className="auth-alert error-alert">
            <span className="auth-alert-icon">⚠️</span>
            <div className="auth-alert-text">{errorMessage}</div>
          </div>
        )}

        {successMessage && (
          <div className="auth-alert success-alert">
            <span className="auth-alert-icon">✅</span>
            <div className="auth-alert-text">{successMessage}</div>
          </div>
        )}

        {emailConfigNote && (
          <div className="auth-alert info-alert">
            <span className="auth-alert-icon">ℹ️</span>
            <div className="auth-alert-text">
              <strong>Server Note:</strong> {emailConfigNote}
            </div>
          </div>
        )}

        {/* ---------------- LOGIN FORM ---------------- */}
        {mode === "login" && (
          <form onSubmit={handleLogin} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="login-email">Gmail Address</label>
              <div className="auth-input-wrapper">
                <input
                  id="login-email"
                  type="email"
                  className="auth-input"
                  placeholder="student@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  autoFocus
                />
              </div>
            </div>

            <div className="form-group">
              <div className="form-group-header">
                <label htmlFor="login-password">Password</label>
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => {
                    resetFormFeedback();
                    setMode("forgot");
                  }}
                >
                  Forgot password?
                </button>
              </div>
              <div className="auth-input-wrapper">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  className="auth-input has-toggle"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="auth-toggle-pwd-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? "Authenticating..." : "Log In to CareerPilot"}
            </button>

            <div className="auth-footer-text">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                className="auth-switch-btn"
                onClick={() => {
                  resetFormFeedback();
                  setMode("register");
                }}
              >
                Register as Student
              </button>
            </div>
          </form>
        )}

        {/* ---------------- REGISTER FORM ---------------- */}
        {mode === "register" && (
          <form onSubmit={handleRegister} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="reg-name">Full Name</label>
              <div className="auth-input-wrapper">
                <input
                  id="reg-name"
                  type="text"
                  className="auth-input"
                  placeholder="e.g. Rahul Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                  autoFocus
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-email">
                Gmail Address <span className="auth-tag-pill">Strictly @gmail.com</span>
              </label>
              <div className="auth-input-wrapper">
                <input
                  id="reg-email"
                  type="email"
                  className="auth-input"
                  placeholder="your.name@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
              <span className="field-hint">
                A 6-digit verification code will be sent to confirm mailbox ownership.
              </span>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-password">Password</label>
                <div className="auth-input-wrapper">
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    className="auth-input has-toggle"
                    placeholder="Min 8 chars"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="auth-toggle-pwd-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    title={showPassword ? "Hide password" : "Show password"}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                        <line x1="1" y1="1" x2="23" y2="23"></line>
                      </svg>
                    ) : (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-confirm-password">Confirm Password</label>
                <div className="auth-input-wrapper">
                  <input
                    id="reg-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    className="auth-input has-toggle"
                    placeholder="Repeat password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="auth-toggle-pwd-btn"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    title={showConfirmPassword ? "Hide password" : "Show password"}
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                        <line x1="1" y1="1" x2="23" y2="23"></line>
                      </svg>
                    ) : (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? "Creating Account..." : "Create Student Account"}
            </button>

            <div className="auth-footer-text">
              Already have an account?{" "}
              <button
                type="button"
                className="auth-switch-btn"
                onClick={() => {
                  resetFormFeedback();
                  setMode("login");
                }}
              >
                Sign In
              </button>
            </div>
          </form>
        )}

        {/* ---------------- VERIFY OTP FORM ---------------- */}
        {mode === "verify" && (
          <form onSubmit={handleVerifyOtp} className="auth-form" noValidate>
            <div className="auth-highlight-box">
              <span className="auth-box-label">Target Mailbox</span>
              <strong className="auth-box-email">{email}</strong>
            </div>

            <div className="form-group">
              <label htmlFor="verify-otp">Enter 6-Digit Verification Code</label>
              <div className="auth-input-wrapper">
                <input
                  id="verify-otp"
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="auth-input otp-input-field"
                  required
                  autoFocus
                />
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? "Verifying..." : "Verify & Activate Account"}
            </button>

            <div className="auth-resend-row">
              <button
                type="button"
                className="auth-link-btn"
                onClick={handleResendOtp}
                disabled={cooldown > 0 || loading}
              >
                {cooldown > 0 ? `Resend Code in ${cooldown}s` : "Resend Verification Code"}
              </button>
              <button
                type="button"
                className="auth-link-btn"
                onClick={() => {
                  resetFormFeedback();
                  setMode("login");
                }}
              >
                Back to Login
              </button>
            </div>
          </form>
        )}

        {/* ---------------- FORGOT PASSWORD FORM ---------------- */}
        {mode === "forgot" && (
          <form onSubmit={handleForgotPassword} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="forgot-email">Registered Gmail Address</label>
              <div className="auth-input-wrapper">
                <input
                  id="forgot-email"
                  type="email"
                  className="auth-input"
                  placeholder="your.account@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  autoFocus
                />
              </div>
              <span className="field-hint">
                We will send password reset instructions to this verified mailbox.
              </span>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? "Sending Reset Token..." : "Send Reset Code"}
            </button>

            <div className="auth-footer-text">
              Remembered your credentials?{" "}
              <button
                type="button"
                className="auth-switch-btn"
                onClick={() => {
                  resetFormFeedback();
                  setMode("login");
                }}
              >
                Return to Login
              </button>
            </div>
          </form>
        )}

        {/* ---------------- RESET PASSWORD FORM ---------------- */}
        {mode === "reset" && (
          <form onSubmit={handleResetPassword} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="reset-token">Reset Token / Code</label>
              <div className="auth-input-wrapper">
                <input
                  id="reset-token"
                  type="text"
                  className="auth-input"
                  placeholder="Enter reset code from your email"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reset-password">New Password</label>
                <div className="auth-input-wrapper">
                  <input
                    id="reset-password"
                    type={showPassword ? "text" : "password"}
                    className="auth-input has-toggle"
                    placeholder="Min 8 chars"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="auth-toggle-pwd-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    title={showPassword ? "Hide password" : "Show password"}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                        <line x1="1" y1="1" x2="23" y2="23"></line>
                      </svg>
                    ) : (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reset-confirm-password">Confirm Password</label>
                <div className="auth-input-wrapper">
                  <input
                    id="reset-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    className="auth-input has-toggle"
                    placeholder="Repeat password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="auth-toggle-pwd-btn"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    title={showConfirmPassword ? "Hide password" : "Show password"}
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                        <line x1="1" y1="1" x2="23" y2="23"></line>
                      </svg>
                    ) : (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? "Updating Password..." : "Update Password & Log In"}
            </button>

            <div className="auth-footer-text">
              <button
                type="button"
                className="auth-switch-btn"
                onClick={() => {
                  resetFormFeedback();
                  setMode("login");
                }}
              >
                Back to Login
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default AuthModal;
