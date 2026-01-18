import React, { useState } from 'react';
import './Login.css';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { LoginModel } from '../../Models/LoginModel';
import { RegisterModel } from '../../Models/RegisterModel';
import { useNavigate } from 'react-router-dom';

import { useDispatch } from 'react-redux';
import { setUser } from '../../Redux/Slices/UserSlice';  // ייבוא ה-action לשמירת המשתמש ב-Redux

const initialLoginValues = new LoginModel();
const initialRegisterValues = new RegisterModel();

const loginValidationSchema = yup.object({
  name: yup
    .string()
    .required('שדה חובה')
    .matches(/^[A-Za-zא-ת ]+$/, 'יש להכניס רק אותיות ורווחים'),
  password: yup
    .string()
    .required('שדה חובה')
    .min(2, 'מינימום תווים 2'),
});

const registerValidationSchema = yup.object({
  name: yup
    .string()
    .required('שדה חובה')
    .matches(/^[A-Za-zא-ת ]+$/, 'יש להכניס רק אותיות ורווחים'),
  email: yup.string().email('כתובת מייל שגויה').required('שדה חובה'),
  password: yup.string().required('שדה חובה').min(2, 'מינימום תווים 2'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'הסיסמאות לא תואמות')
    .required('יש לאשר סיסמה'),
});

const Login: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();  // הפונקציה ל-Redux dispatch

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loginError, setLoginError] = useState<string | null>(null);

  const formik = useFormik({
    initialValues: mode === 'login' ? initialLoginValues : initialRegisterValues,
    validationSchema: mode === 'login' ? loginValidationSchema : registerValidationSchema,
    enableReinitialize: true,
    onSubmit: async (values: RegisterModel) => {
      if (mode === 'register') {
        try {
          const response = await fetch('http://localhost:3001/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(values),
          });

          if (!response.ok) {
            throw new Error('Network response was not ok');
          }

          const data = await response.json();
          alert('Registration successful! User ID: ' + data.id);
          setLoginError(null);
          setMode('login');
        } catch (error) {
          alert('Registration failed');
        }
      } else {
        try {
          const query = `?name=${encodeURIComponent(values.name)}&password=${encodeURIComponent(values.password)}`;
          const response = await fetch(`http://localhost:3001/users${query}`);

          if (!response.ok) {
            throw new Error('Network response was not ok');
          }

          const users = await response.json();

          if (users.length > 0) {
            const user = users[0];
console.log(user)
            // שמירת המשתמש ב-Redux בלבד:
            dispatch(setUser(user));

            if (user.isAdmin) {
              alert('ברוך הבא, מנהל ' + user.name);
            } else {
              alert('ברוך הבא, ' + user.name);
            }

            setLoginError(null);

            // השהייה של 1.5 שניות לפני המעבר לדף הבית
            await new Promise(resolve => setTimeout(resolve, 1500));

            navigate('/Header/Home');
          } else {
            setLoginError('שם משתמש או סיסמה שגויים');
          }
        } catch (error) {
          setLoginError('שגיאה בשרת, נסה שוב מאוחר יותר');
        }
      }
    },
  });

  return (
    <div className="LoginForm">
      <div className="container">
        <div className="screen">
          <div className="screen__content">
            <form onSubmit={formik.handleSubmit} className="login">
              <div className="login__field">
                <i className="login__icon fas fa-user"></i>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className="login__input"
                  placeholder="User name"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.name}
                />
                <br />
                {formik.touched.name && formik.errors.name ? (
                  <small className="text-danger">{formik.errors.name}</small>
                ) : null}
              </div>

              {mode === 'register' && (
                <div className="login__field">
                  <i className="login__icon fas fa-envelope"></i>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="login__input"
                    placeholder="Email"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.email || ''}
                  />
                  <br />
                  {formik.touched.email && formik.errors.email ? (
                    <small className="text-danger">{formik.errors.email}</small>
                  ) : null}
                </div>
              )}

              <div className="login__field">
                <i className="login__icon fas fa-lock"></i>
                <input
                  id="password"
                  name="password"
                  type="password"
                  className="login__input"
                  placeholder="Password"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.password}
                />
                <br />
                {formik.touched.password && formik.errors.password ? (
                  <small className="text-danger">{formik.errors.password}</small>
                ) : null}
              </div>

              {mode === 'register' && (
                <div className="login__field">
                  <i className="login__icon fas fa-lock"></i>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    className="login__input"
                    placeholder="Confirm Password"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.confirmPassword || ''}
                  />
                  <br />
                  {formik.touched.confirmPassword && formik.errors.confirmPassword ? (
                    <small className="text-danger">{formik.errors.confirmPassword}</small>
                  ) : null}
                </div>
              )}

              <button type="submit" className="button login__submit">
                <span className="button__text">{mode === 'login' ? 'Log In Now' : 'Register Now'}</span>
                <i className="button__icon fas fa-chevron-right"></i>
              </button>
            </form>

            {loginError && (
              <div className="text-danger" style={{ marginTop: 10 }}>
                {loginError}
              </div>
            )}

            <div className="social-login" style={{ marginTop: 20 }}>
              <button
                type="button"
                className="toggle-mode-button"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setLoginError(null);
                }}
                style={{ marginTop: 20, background: 'none', border: 'none', color: '#000000', cursor: 'pointer' }}
              >
                {mode === 'login' ? 'אין לך חשבון? הרשמה כאן' : 'כבר יש לך חשבון? התחבר'}
              </button>
              <div className="social-icons">
                <a href="#" className="social-login__icon fab fa-instagram"></a>
                <a href="#" className="social-login__icon fab fa-facebook"></a>
                <a href="#" className="social-login__icon fab fa-twitter"></a>
              </div>
            </div>
          </div>

          <div className="screen__background">
            <span className="screen__background__shape screen__background__shape4"></span>
            <span className="screen__background__shape screen__background__shape3"></span>
            <span className="screen__background__shape screen__background__shape2"></span>
            <span className="screen__background__shape screen__background__shape1"></span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
