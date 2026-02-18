import React from "react";
import "../styles/auth.css";

const ForgotPassword = () => {
  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-left">
          <div className="auth-logo">Reset Password</div>
          <p className="auth-text">
            Enter your email or phone number to reset your password.
          </p>
        </div>

        <div className="auth-card">
          <input
            type="text"
            placeholder="Email address or phone number"
            className="auth-input"
          />

          <button className="auth-btn">
            Send Reset Link
          </button>

          <a href="/login/user" className="auth-link">
            Back to login
          </a>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
