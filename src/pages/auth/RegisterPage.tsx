import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, UserPlus, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { registerUser, clearAuthError } from '../../store/slices/authSlice';
import { springConfig } from '../../common/motion/motion-skills';
import {
  evaluatePasswordStrength,
  isErr,
  validateRegisterForm,
  type FieldErrors,
} from '../../common/fp';

export const RegisterPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useAppSelector((state) => state.auth);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/activities', { replace: true });
    }
    return () => {
      dispatch(clearAuthError());
    };
  }, [isAuthenticated, navigate, dispatch]);

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const strengthBarClass =
    strength.level === 'strong'
      ? 'bg-emerald-500'
      : strength.level === 'medium'
        ? 'bg-theme-gold'
        : 'bg-theme-accent';

  const strengthTextClass =
    strength.level === 'strong'
      ? 'text-emerald-500'
      : strength.level === 'medium'
        ? 'text-theme-gold'
        : 'text-theme-accent';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateRegisterForm({
      username,
      email,
      password,
      confirmPassword,
      avatarUrl,
    });

    if (isErr(validation)) {
      setFieldErrors(validation.error);
      return;
    }

    setFieldErrors({});
    dispatch(registerUser(validation.value));
  };

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors({ ...fieldErrors, [field]: '' });
    }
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
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-theme-gold/15 border border-theme-gold/50 text-theme-gold text-xs font-black uppercase tracking-wider mb-6">
              <Sparkles className="w-4 h-4" />
              <span>Nuevo Jugador</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-theme-text mb-4">
              Crea tu perfil y desbloquea el Nivel 1.
            </h1>
            <p className="text-theme-text-secondary text-sm leading-relaxed mb-6">
              Al registrarte recibirás automáticamente tu tema inicial de la paleta oficial Bento Nivel 0 y acceso inmediato a actividades y proyectos colaborativos.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-theme-elevated border border-theme-border flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-theme-primary flex-shrink-0" />
            <p className="text-xs text-theme-text-secondary leading-snug">
              Tus credenciales están protegidas con hash bcrypt, validación funcional estricta y sesiones JWT seguras.
            </p>
          </div>
        </motion.div>

        {/* Right Side: Register Form */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={springConfig.tactile}
          className="bg-theme-card text-theme-text border-2 border-theme-border p-8 rounded-3xl shadow-tactile flex flex-col justify-between"
        >
          <div>
            <h2 className="text-2xl font-black tracking-tight text-theme-text mb-2">
              Crear Cuenta
            </h2>
            <p className="text-sm text-theme-text-secondary mb-5">
              Empieza a convertir tus metas diarias en progreso gamificado.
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

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-theme-text-secondary mb-1">
                  Nombre de Usuario
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    clearFieldError('username');
                  }}
                  placeholder="ej. valkiria_coder"
                  className={`w-full px-4 py-2.5 rounded-2xl bg-theme-elevated text-theme-text placeholder:text-theme-text-muted border-2 focus:outline-none font-medium text-sm transition-all ${
                    fieldErrors.username
                      ? 'border-theme-accent'
                      : 'border-theme-border focus:border-theme-primary'
                  }`}
                />
                {fieldErrors.username && (
                  <p className="mt-1 text-[11px] font-bold text-theme-accent">
                    {fieldErrors.username}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-theme-text-secondary mb-1">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  placeholder="tu@correo.com"
                  className={`w-full px-4 py-2.5 rounded-2xl bg-theme-elevated text-theme-text placeholder:text-theme-text-muted border-2 focus:outline-none font-medium text-sm transition-all ${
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
                <label className="block text-xs font-black uppercase tracking-wider text-theme-text-secondary mb-1">
                  Contraseña
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError('password');
                  }}
                  placeholder="Mínimo 8 caracteres"
                  className={`w-full px-4 py-2.5 rounded-2xl bg-theme-elevated text-theme-text placeholder:text-theme-text-muted border-2 focus:outline-none font-medium text-sm transition-all ${
                    fieldErrors.password
                      ? 'border-theme-accent'
                      : 'border-theme-border focus:border-theme-primary'
                  }`}
                />
                {/* Visual Password Strength Meter */}
                {password.length > 0 && (
                  <div className="mt-1.5 space-y-1">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-wider">
                      <span className="text-theme-text-muted">Fortaleza</span>
                      <span className={strengthTextClass}>
                        {strength.label} ({strength.score}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-theme-elevated border border-theme-border/40 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${strengthBarClass}`}
                        style={{ width: `${strength.score}%` }}
                      />
                    </div>
                  </div>
                )}
                {fieldErrors.password && (
                  <p className="mt-1 text-[11px] font-bold text-theme-accent">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-theme-text-secondary mb-1">
                  Confirmar Contraseña
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearFieldError('confirmPassword');
                  }}
                  placeholder="Repite tu contraseña"
                  className={`w-full px-4 py-2.5 rounded-2xl bg-theme-elevated text-theme-text placeholder:text-theme-text-muted border-2 focus:outline-none font-medium text-sm transition-all ${
                    fieldErrors.confirmPassword
                      ? 'border-theme-accent'
                      : 'border-theme-border focus:border-theme-primary'
                  }`}
                />
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-[11px] font-bold text-theme-accent">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-theme-text-secondary mb-1">
                  URL de Avatar HTTPS (Opcional)
                </label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => {
                    setAvatarUrl(e.target.value);
                    clearFieldError('avatarUrl');
                  }}
                  placeholder="https://images.unsplash.com/..."
                  className={`w-full px-4 py-2.5 rounded-2xl bg-theme-elevated text-theme-text placeholder:text-theme-text-muted border-2 focus:outline-none font-medium text-sm transition-all ${
                    fieldErrors.avatarUrl
                      ? 'border-theme-accent'
                      : 'border-theme-border focus:border-theme-primary'
                  }`}
                />
                {fieldErrors.avatarUrl && (
                  <p className="mt-1 text-[11px] font-bold text-theme-accent">
                    {fieldErrors.avatarUrl}
                  </p>
                )}
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={springConfig.tactile}
                className="w-full mt-2 py-3 px-6 rounded-2xl bg-theme-primary hover:opacity-95 text-theme-text-inverse font-black text-sm tracking-wide shadow-tactile-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-all cursor-pointer"
              >
                {loading ? (
                  <span className="animate-spin rounded-full h-5 w-5 border-2 border-theme-text-inverse border-t-transparent" />
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Registrar e Iniciar HUD</span>
                  </>
                )}
              </motion.button>
            </form>
          </div>

          <div className="mt-5 pt-4 border-t border-theme-border text-center">
            <p className="text-xs text-theme-text-secondary">
              ¿Ya tienes cuenta de jugador?{' '}
              <Link
                to="/login"
                className="font-bold text-theme-primary hover:underline"
              >
                Inicia sesión aquí
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
