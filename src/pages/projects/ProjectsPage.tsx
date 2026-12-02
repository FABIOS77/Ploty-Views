import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FolderKanban,
  Plus,
  Users,
  User,
  CheckCircle2,
  Sparkles,
  X,
  Palette,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchProjects,
  createProject,
  setSelectedProject,
} from '../../store/slices/projectsSlice';
import { BentoSpringCard } from '../../common/motion/BentoSpringCard';
import { StaggerContainer, StaggerItem } from '../../common/motion/StaggerList';
import { springConfig } from '../../common/motion/motion-skills';
import { isErr, validateProjectForm, type FieldErrors } from '../../common/fp';
import { PlotyIcon, PROJECT_ICON_OPTIONS } from '../../components/PlotyIcon';
import { ProjectDetailModal } from './ProjectDetailModal';

const COLOR_PRESETS = [
  '#7477FF', // Periwinkle
  '#F66554', // Coral
  '#F59E0B', // Amber Gold
  '#3B82F6', // Blue
  '#10B981', // Emerald
  '#EC4899', // Pink
  '#6366F1', // Indigo
];

export const ProjectsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { projects, loading, error, selectedProject } = useAppSelector(
    (state) => state.projects,
  );

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [colorHex, setColorHex] = useState(COLOR_PRESETS[0]);
  const [icon, setIcon] = useState(PROJECT_ICON_OPTIONS[0].value);
  const [isTeamProject, setIsTeamProject] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    dispatch(fetchProjects());
  }, [dispatch]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateProjectForm({ name, description });
    if (isErr(validation)) {
      setFieldErrors(validation.error);
      return;
    }

    setFieldErrors({});
    const res = await dispatch(
      createProject({
        name: validation.value.name,
        description: validation.value.description,
        colorHex,
        icon,
        isTeamProject,
      }),
    );

    if (createProject.fulfilled.match(res)) {
      setName('');
      setDescription('');
      setIsTeamProject(false);
      setIcon(PROJECT_ICON_OPTIONS[0].value);
      setIsCreateOpen(false);
    }
  };

  return (
    <div className="space-y-6 text-theme-text">
      {/* Header Bento Card */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={springConfig.tactile}
        className="bg-theme-card text-theme-text border-2 border-theme-border p-6 sm:p-8 rounded-3xl shadow-tactile flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-2xl bg-theme-primary/15 border border-theme-primary/40 text-theme-primary text-xs font-black uppercase tracking-wider">
            <FolderKanban className="w-3.5 h-3.5" />
            <span>Módulo de Proyectos</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-theme-text">
            Proyectos Colaborativos & Individuales
          </h2>
          <p className="text-sm text-theme-text-secondary">
            Organiza tus metas personales o grupales, asigna roles de equipo y monitoriza el progreso real incluyendo hábitos recurrentes.
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setFieldErrors({});
            setIsCreateOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-theme-primary hover:opacity-95 text-theme-text-inverse font-black text-sm shadow-tactile-sm transition-all flex-shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Proyecto</span>
        </motion.button>
      </motion.div>

      {/* Backend Error Banner */}
      {error && (
        <div className="p-4 rounded-2xl bg-theme-accent/15 border-2 border-theme-accent/50 text-theme-text flex items-center gap-2.5 text-xs font-black">
          <AlertCircle className="w-4 h-4 text-theme-accent shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Projects Grid */}
      {loading && projects.length === 0 ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-3 border-theme-primary border-t-transparent" />
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-theme-card text-theme-text border-2 border-theme-border p-12 rounded-3xl shadow-tactile text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-theme-primary/15 border-2 border-theme-primary/30 text-theme-primary flex items-center justify-center mx-auto">
            <PlotyIcon name="solar:rocket-2-bold-duotone" size={32} />
          </div>
          <h3 className="text-lg font-black text-theme-text">
            Aún no tienes proyectos creados
          </h3>
          <p className="text-xs text-theme-text-secondary max-w-md mx-auto">
            Crea tu primer proyecto para agrupar actividades, invitar colaboradores y seguir tu progreso.
          </p>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-theme-primary text-theme-text-inverse text-xs font-black shadow-sm cursor-pointer"
          >
            Crear Primer Proyecto
          </button>
        </div>
      ) : (
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            const summary = project.progressSummary ?? project.summary;
            const progress = summary?.progressPercent ?? 0;
            const totalActivities =
              summary?.totalCount ?? summary?.total ?? project._count?.activities ?? 0;
            const memberCount = project.memberCount ?? project.members?.length ?? 0;

            return (
              <StaggerItem key={project.id}>
                <BentoSpringCard
                  onClick={() => dispatch(setSelectedProject(project))}
                  className="bg-theme-card text-theme-text p-6 rounded-3xl shadow-tactile border-2 border-theme-border hover:border-theme-primary flex flex-col justify-between h-full group cursor-pointer transition-colors"
                >
                  <div className="space-y-4">
                    {/* Card Header with Color Accent & Vector Icon */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm border border-theme-border shrink-0"
                          style={{
                            backgroundColor: `${project.colorHex || '#7477FF'}25`,
                            color: project.colorHex || '#7477FF',
                          }}
                        >
                          <PlotyIcon
                            name={project.icon || 'solar:rocket-2-bold-duotone'}
                            size={26}
                          />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-black text-base text-theme-text group-hover:text-theme-primary transition-colors line-clamp-1">
                            {project.name}
                          </h4>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            <span className="text-[11px] font-bold text-theme-text-muted uppercase tracking-wider">
                              {totalActivities} Actividades
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-lg ${
                                project.isTeamProject
                                  ? 'bg-theme-primary/15 text-theme-primary border border-theme-primary/30'
                                  : 'bg-theme-elevated text-theme-text-secondary border border-theme-border'
                              }`}
                            >
                              {project.isTeamProject ? (
                                <>
                                  <Users className="w-3 h-3" /> Equipo
                                </>
                              ) : (
                                <>
                                  <User className="w-3 h-3" /> Individual
                                </>
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div
                        className="w-3.5 h-3.5 rounded-full border border-theme-border shrink-0"
                        style={{ backgroundColor: project.colorHex }}
                        title="Color del proyecto"
                      />
                    </div>

                    <p className="text-xs text-theme-text-secondary line-clamp-2 leading-relaxed min-h-[36px]">
                      {project.description || 'Sin descripción detallada.'}
                    </p>

                    {/* Progress Bar */}
                    <div className="space-y-1.5 pt-2">
                      <div className="flex justify-between items-center text-[11px] font-black">
                        <span className="flex items-center gap-1 text-theme-text-secondary">
                          <CheckCircle2 className="w-3.5 h-3.5 text-theme-accent" />
                          Progreso ({summary?.completed ?? 0}/{totalActivities})
                        </span>
                        <span className="text-theme-primary">{progress}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-theme-elevated border border-theme-border/40 overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: project.colorHex || '#7477FF' }}
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.6 }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: Members Avatars */}
                  <div className="mt-5 pt-4 border-t border-theme-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center -space-x-2">
                        {project.members && project.members.length > 0 ? (
                          project.members.slice(0, 4).map((member) => {
                            const username =
                              member.user?.username ??
                              (member as any).username ??
                              'Usuario';
                            const avatarUrl =
                              member.user?.avatarUrl ?? (member as any).avatarUrl;

                            return (
                              <div
                                key={member.id}
                                className="w-7 h-7 rounded-full border-2 border-theme-card bg-theme-primary/20 flex items-center justify-center text-[10px] font-black text-theme-text overflow-hidden shadow-sm"
                                title={username}
                              >
                                {avatarUrl ? (
                                  <img
                                    src={avatarUrl}
                                    alt={username}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  (username || 'U').slice(0, 2).toUpperCase()
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <div className="w-7 h-7 rounded-full border-2 border-theme-card bg-theme-elevated flex items-center justify-center text-xs">
                            <Users className="w-3.5 h-3.5 text-theme-text-muted" />
                          </div>
                        )}
                      </div>
                      <span className="text-[11px] font-bold text-theme-text-muted">
                        {memberCount} {memberCount === 1 ? 'miembro' : 'miembros'}
                      </span>
                    </div>

                    <span className="text-[11px] font-black text-theme-primary group-hover:underline flex items-center gap-1">
                      <span>Ver Detalles</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </BentoSpringCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      {/* New Project Modal */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={springConfig.tactile}
              className="bg-theme-card text-theme-text border-2 border-theme-border w-full max-w-lg rounded-3xl shadow-tactile p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-2xl bg-theme-primary/15 text-theme-primary border border-theme-primary/30 flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-black text-theme-text">
                    Crear Nuevo Proyecto
                  </h3>
                </div>
                <button
                  onClick={() => setIsCreateOpen(false)}
                  aria-label="Cerrar modal"
                  className="p-1.5 rounded-xl bg-theme-elevated hover:bg-theme-elevated/80 text-theme-text-secondary cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} noValidate className="space-y-4">
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-theme-text mb-1">
                    Nombre del Proyecto *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) setFieldErrors({ ...fieldErrors, name: '' });
                    }}
                    placeholder="ej. Lanzamiento Ploty v2"
                    className={`w-full px-4 py-2.5 rounded-2xl bg-theme-elevated text-theme-text placeholder:text-theme-text-muted border-2 focus:outline-none text-sm font-medium ${
                      fieldErrors.name
                        ? 'border-theme-accent'
                        : 'border-theme-border focus:border-theme-primary'
                    }`}
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-[11px] font-bold text-theme-accent">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-theme-text mb-1">
                    Descripción (Opcional, máx. 500 caracteres)
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      if (fieldErrors.description)
                        setFieldErrors({ ...fieldErrors, description: '' });
                    }}
                    placeholder="Objetivos, hitos y alcance del proyecto..."
                    className={`w-full px-4 py-2.5 rounded-2xl bg-theme-elevated text-theme-text placeholder:text-theme-text-muted border-2 focus:outline-none text-xs font-medium resize-none ${
                      fieldErrors.description
                        ? 'border-theme-accent'
                        : 'border-theme-border focus:border-theme-primary'
                    }`}
                  />
                  {fieldErrors.description && (
                    <p className="mt-1 text-[11px] font-bold text-theme-accent">
                      {fieldErrors.description}
                    </p>
                  )}
                </div>

                {/* Toggle Individual / En Equipo */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-theme-text mb-1.5">
                    Tipo de Proyecto
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setIsTeamProject(false)}
                      className={`p-3 rounded-2xl border-2 font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        !isTeamProject
                          ? 'bg-theme-primary text-theme-text-inverse border-theme-primary shadow-sm'
                          : 'bg-theme-elevated text-theme-text-secondary border-theme-border hover:border-theme-primary/50'
                      }`}
                    >
                      <User className="w-4 h-4" />
                      <span>Proyecto Individual</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsTeamProject(true)}
                      className={`p-3 rounded-2xl border-2 font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        isTeamProject
                          ? 'bg-theme-primary text-theme-text-inverse border-theme-primary shadow-sm'
                          : 'bg-theme-elevated text-theme-text-secondary border-theme-border hover:border-theme-primary/50'
                      }`}
                    >
                      <Users className="w-4 h-4" />
                      <span>Proyecto en Equipo</span>
                    </button>
                  </div>
                </div>

                {/* Icon & Color Presets */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-theme-text mb-1.5">
                      Ícono
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {PROJECT_ICON_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setIcon(opt.value)}
                          title={opt.label}
                          aria-label={opt.label}
                          className={`w-9 h-9 rounded-xl flex items-center justify-center border-2 transition-all cursor-pointer ${
                            icon === opt.value
                              ? 'border-theme-primary bg-theme-primary/20 text-theme-primary scale-105'
                              : 'border-theme-border bg-theme-elevated text-theme-text-secondary hover:text-theme-text'
                          }`}
                        >
                          <PlotyIcon name={opt.value} size={20} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-1 text-xs font-black uppercase tracking-wider text-theme-text mb-1.5">
                      <Palette className="w-3.5 h-3.5" /> Color
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {COLOR_PRESETS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setColorHex(c)}
                          aria-label={`Seleccionar color ${c}`}
                          className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                            colorHex === c
                              ? 'border-theme-text scale-110 shadow-sm ring-2 ring-theme-primary/50'
                              : 'border-theme-border'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="px-4 py-2.5 rounded-2xl bg-theme-elevated border-2 border-theme-border text-theme-text font-bold text-xs hover:opacity-90 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-2xl bg-theme-primary text-theme-text-inverse font-black text-xs shadow-tactile-sm hover:opacity-95 cursor-pointer"
                  >
                    Crear Proyecto
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Project Detail Modal */}
      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          isOpen={Boolean(selectedProject)}
          onClose={() => dispatch(setSelectedProject(null))}
        />
      )}
    </div>
  );
};
