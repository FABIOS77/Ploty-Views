import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, LogIn, Flame, Trophy, Coins, AlertCircle } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { loginUser, clearAuthError } from '../../store/slices/authSlice';
import { springConfig } from '../../common/motion/motion-skills';
import { isErr, validateLoginForm, type FieldErrors } from '../../common/fp';

export const LoginPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useAppSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/activities', { replace: true });
    }
    return () => {
      dispatch(clearAuthError());
    };
  }, [isAuthenticated, navigate, dispatch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateLoginForm({ email, password });
    if (isErr(validation)) {
      setFieldErrors(validation.error);
      return;
    }
    setFieldErrors({});
    dispatch(loginUser(validation.value));
  };

  return (
    <div className="min-h-screen bg-theme-canvas text-theme-text flex items-center justify-center p-4 sm:p-6 lg:p-8 transition-colors">
      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Left Side: Bento Brand Card */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={springConfig.tactile}
          className="bg-theme-card text-theme-text border-2 border-theme-border p-8 rounded-3xl shadow-tactile flex flex-col justify-between"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-theme-primary/15 border border-theme-primary/40 text-theme-primary text-xs font-black uppercase tracking-wider mb-6">
              <Sparkles className="w-4 h-4" />
              <span>Ploty Platform v3.0</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-theme-text mb-4">
              Gamifica tu productividad táctil.
            </h1>
            <p className="text-theme-text-secondary text-sm leading-relaxed mb-6">
              Gestiona tareas únicas y hábitos recurrentes, acumula XP, mantén rachas activas y desbloquea medallas cosméticas.
            </p>
          </div>

          {/* Gamification Preview Bento Pills */}
          <div className="grid grid-cols-2 gap-3 pt-6 border-t border-theme-border">
            <div className="p-3.5 rounded-2xl bg-theme-elevated border border-theme-border flex items-center gap-2.5">
              <Flame className="w-5 h-5 text-theme-accent flex-shrink-0" />
              <div>
                <p className="text-xs font-bold text-theme-text">Rachas Diarias</p>
                <p className="text-[11px] text-theme-text-muted">Multiplica tu XP</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-theme-elevated border border-theme-border flex items-center gap-2.5">
              <Coins className="w-5 h-5 text-theme-gold flex-shrink-0" />
              <div>
                <p className="text-xs font-bold text-theme-text">Monedas Ploty</p>
                <p className="text-[11px] text-theme-text-muted">Tienda cosmética</p>
              </div>
            </div>

            <div className="col-span-2 p-3.5 rounded-2xl bg-theme-elevated border border-theme-border flex items-center gap-2.5">
              <Trophy className="w-5 h-5 text-theme-primary flex-shrink-0" />
              <div>
                <p className="text-xs font-bold text-theme-text">
                  Arquitectura Funcional Pura
                </p>
                <p className="text-[11px] text-theme-text-muted">
                  Transformaciones inmutables y validadores Result&lt;T, E&gt;
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Side: Login Form Bento Card */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={springConfig.tactile}
          className="bg-theme-card text-theme-text border-2 border-theme-border p-8 rounded-3xl shadow-tactile flex flex-col justify-between"
        >
          <div>
            <h2 className="text-2xl font-black tracking-tight text-theme-text mb-2">
              Iniciar Sesión
            </h2>
            <p className="text-sm text-theme-text-secondary mb-6">
              Ingresa tus credenciales para acceder a tu HUD.
            </p>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 rounded-2xl bg-theme-accent/15 border border-theme-accent/40 text-theme-text flex items-center gap-2 text-xs font-bold"
              >
                <AlertCircle className="w-4 h-4 text-theme-accent flex-shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-theme-text-secondary mb-1.5">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: '' });
                  }}
                  placeholder="demo@ploty.app"
                  className={`w-full px-4 py-3 rounded-2xl bg-theme-elevated text-theme-text placeholder:text-theme-text-muted border-2 focus:outline-none font-medium text-sm transition-all ${
                    fieldErrors.email
                      ? 'border-theme-accent'
                      : 'border-theme-border focus:border-theme-primary'
                  }`}
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-[11px] font-bold text-theme-accent">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-theme-text-secondary mb-1.5">
                  Contraseña
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: '' });
                  }}
                  placeholder="••••••••"
                  className={`w-full px-4 py-3 rounded-2xl bg-theme-elevated text-theme-text placeholder:text-theme-text-muted border-2 focus:outline-none font-medium text-sm transition-all ${
                    fieldErrors.password
                      ? 'border-theme-accent'
                      : 'border-theme-border focus:border-theme-primary'
                  }`}
                />
                {fieldErrors.password && (
                  <p className="mt-1 text-[11px] font-bold text-theme-accent">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={springConfig.tactile}
                className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-theme-primary hover:opacity-95 text-theme-text-inverse font-black text-sm tracking-wide shadow-tactile-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-all cursor-pointer"
              >
                {loading ? (
                  <span className="animate-spin rounded-full h-5 w-5 border-2 border-theme-text-inverse border-t-transparent" />
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Ingresar al Juego</span>
                  </>
                )}
              </motion.button>
            </form>
          </div>

          <div className="mt-8 pt-4 border-t border-theme-border text-center space-y-2">
            <p className="text-[11px] text-theme-text-muted">
              Cuenta demo:{' '}
              <span className="font-black text-theme-text">demo@ploty.app</span> /{' '}
              <span className="font-black text-theme-text">Demo1234!</span>
            </p>
            <p className="text-xs text-theme-text-secondary">
              ¿No tienes cuenta de jugador?{' '}
              <Link
                to="/register"
                className="font-bold text-theme-primary hover:underline"
              >
                Regístrate aquí
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
