import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import useAuth from "../hooks/useAuth";

import {
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  validateFirstName,
  validateLastName,
} from "../utils/validators";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const { user, isAuthInitialized, login, signUp, loading, error, clearError } =
    useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isLogin = new URLSearchParams(location.search).get("mode") !== "signup";
  const from = location.state?.from?.pathname || "/feed";

  // If already authenticated and session initialized, redirect to target page
  useEffect(() => {
    if (isAuthInitialized && user) {
      navigate(from, { replace: true });
    }
  }, [isAuthInitialized, user, navigate, from]);

  const validateLoginForm = () => {
    const errors = {};
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    if (emailErr) errors.email = emailErr;
    if (passErr) errors.password = passErr;
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateSignUpForm = () => {
    const errors = {};
    const firstErr = validateFirstName(firstName);
    const lastErr = validateLastName(lastName);
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    const confirmErr = validateConfirmPassword(password, confirmPassword);
    if (firstErr) errors.firstName = firstErr;
    if (lastErr) errors.lastName = lastErr;
    if (emailErr) errors.email = emailErr;
    if (passErr) errors.password = passErr;
    if (confirmErr) errors.confirmPassword = confirmErr;
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    clearError();
    if (isLogin) {
      if (!validateLoginForm()) return;
      login(email, password);
    } else {
      if (!validateSignUpForm()) return;
      signUp({ firstName, lastName, email, password });
    }
  };

  const toggleMode = (mode) => {
    if (mode === isLogin) return;
    navigate(mode ? "/login" : "/login?mode=signup", { state: location.state });
    setFieldErrors({});
    clearError();
  };

  // Clear field error on change
  const handleFieldChange = (setter, field) => (e) => {
    setter(e.target.value);
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const fields = [
    ...(!isLogin
      ? [
          ["firstName", "First name", firstName, setFirstName, "given-name"],
          ["lastName", "Last name", lastName, setLastName, "family-name"],
        ]
      : []),
    ["email", "Email address", email, setEmail, "email"],
    [
      "password",
      "Password",
      password,
      setPassword,
      isLogin ? "current-password" : "new-password",
      showPassword,
      setShowPassword,
    ],
    ...(!isLogin
      ? [
          [
            "confirmPassword",
            "Confirm password",
            confirmPassword,
            setConfirmPassword,
            "new-password",
            showConfirmPassword,
            setShowConfirmPassword,
          ],
        ]
      : []),
  ];
  return (
    <div className="wrap account">
      <form onSubmit={handleSubmit} noValidate>
        <h1>{isLogin ? "Welcome back" : "Join DevTinder"}</h1>
        {fields.map(
          ([key, label, value, setValue, complete, visible, toggle]) => (
            <div key={key}>
              <label htmlFor={key}>{label}</label>
              <div className="field">
                <input
                  id={key}
                  value={value}
                  onChange={handleFieldChange(setValue, key)}
                  type={
                    toggle && !visible
                      ? "password"
                      : key === "email"
                        ? "email"
                        : "text"
                  }
                  autoComplete={complete}
                  aria-invalid={!!fieldErrors[key]}
                  aria-describedby={
                    fieldErrors[key] ? key + "-error" : undefined
                  }
                />
                {toggle && (
                  <button
                    type="button"
                    aria-label={
                      (visible ? "Hide " : "Show ") + label.toLowerCase()
                    }
                    onClick={() => toggle(!visible)}
                  >
                    {visible ? "Hide" : "Show"}
                  </button>
                )}
              </div>
              {fieldErrors[key] && (
                <p role="alert" id={key + "-error"}>
                  {fieldErrors[key]}
                </p>
              )}
            </div>
          ),
        )}
        {error && <p role="alert">{error}</p>}
        <button type="submit" className="action" disabled={loading}>
          {loading ? "Please wait…" : isLogin ? "Log in" : "Create account"}
        </button>
        <p>
          {isLogin ? "New to DevTinder? " : "Already a member? "}
          <button type="button" onClick={() => toggleMode(!isLogin)}>
            {isLogin ? "Sign up" : "Log in"}
          </button>
        </p>
      </form>
      <img className="pair" src="/pair.png" alt="" width="204" height="143" />
    </div>
  );
};
export default Login;
