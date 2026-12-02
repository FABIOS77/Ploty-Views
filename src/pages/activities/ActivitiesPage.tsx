import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckSquare,
  Plus,
  Minus,
  Repeat,
  Sparkles,
  Coins,
  Calendar,
  FolderKanban,
  CheckCircle2,
  Clock,
  X,
  Flame,
  Award,
  Pencil,
  Trash2,
  Play,
  AlertCircle,
  AlertTriangle,
  User as UserIcon,
  ChevronDown,
  ChevronUp,
  Check,
} from 'lucide-react';
import { PlotyIcon } from '../../components/PlotyIcon';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchActivities,
  createActivity,
  updateActivity,
  deleteActivity,
  completeActivity,
  updateActivityProgress,
  setFilters,
  clearActivitiesError,
  clearConflictNotice,
  selectFilteredActivitiesMemo,
  selectActivitiesSummaryMemo,
} from '../../store/slices/activitiesSlice';
import { syncUserStats } from '../../store/slices/authSlice';
import { queueRewardNotification } from '../../store/slices/gamificationSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import {
  computeActivitiesSummary,
  selectIndependentActivitiesCount,
  type ActivityItem,
  type ActivityTrackingMode,
} from '../../common/fp/activity-selectors.fp';
import { BentoSpringCard } from '../../common/motion/BentoSpringCard';
import { StaggerContainer, StaggerItem } from '../../common/motion/StaggerList';
import {
  triggerDopamineConfetti,
  triggerLevelUpCelebration,
} from '../../common/motion/confetti';
import { springConfig } from '../../common/motion/motion-skills';
import { isErr, validateActivityForm, type FieldErrors } from '../../common/fp';

type ActivityCategoryKey =
  | 'SALUD'
  | 'ESTUDIO'
  | 'HOBBIES'
  | 'BIENESTAR'
  | 'PRODUCTIVIDAD';

interface CategoryOption {
  readonly value: 'ALL' | ActivityCategoryKey;
  readonly label: string;
  readonly icon: string;
}

const CATEGORY_OPTIONS: readonly CategoryOption[] = Object.freeze([
  { value: 'ALL', label: 'Todas', icon: 'solar:layers-minimalistic-bold-duotone' },
  { value: 'SALUD', label: 'Salud', icon: 'solar:heart-pulse-bold-duotone' },
  { value: 'ESTUDIO', label: 'Estudio', icon: 'solar:book-2-bold-duotone' },
  { value: 'HOBBIES', label: 'Hobbies', icon: 'solar:gamepad-bold-duotone' },
  { value: 'BIENESTAR', label: 'Bienestar', icon: 'solar:meditation-round-bold-duotone' },
  { value: 'PRODUCTIVIDAD', label: 'Productividad', icon: 'solar:bolt-bold-duotone' },
]);

const CATEGORY_META: Readonly<Record<string, { label: string; icon: string }>> = Object.freeze({
  SALUD: { label: 'Salud', icon: 'solar:heart-pulse-bold-duotone' },
  ESTUDIO: { label: 'Estudio', icon: 'solar:book-2-bold-duotone' },
  HOBBIES: { label: 'Hobbies', icon: 'solar:gamepad-bold-duotone' },
  BIENESTAR: { label: 'Bienestar', icon: 'solar:meditation-round-bold-duotone' },
  PRODUCTIVIDAD: { label: 'Productividad', icon: 'solar:bolt-bold-duotone' },
});

interface QuickGoalTemplate {
  readonly id: string;
  readonly title: string;
  readonly trackingMode: ActivityTrackingMode;
  readonly targetValue: number;
  readonly stepValue: number;
  readonly unit: string;
  readonly category: ActivityCategoryKey;
  readonly type: 'SINGLE' | 'RECURRING';
  readonly icon: string;
}

const QUICK_GOAL_TEMPLATES: readonly QuickGoalTemplate[] = Object.freeze([
  {
    id: 'walk-8000',
    title: 'Caminar 8,000 pasos',
    trackingMode: 'COUNTER',
    targetValue: 8000,
    stepValue: 1000,
    unit: 'pasos',
    category: 'SALUD',
    type: 'RECURRING',
    icon: 'solar:running-round-bold-duotone',
  },
  {
    id: 'water-8',
    title: 'Beber 8 vasos de agua',
    trackingMode: 'COUNTER',
    targetValue: 8,
    stepValue: 1,
    unit: 'vasos',
    category: 'BIENESTAR',
    type: 'RECURRING',
    icon: 'solar:waterdrops-bold-duotone',
  },
  {
    id: 'workout-45',
    title: 'Entrenar 45 minutos',
    trackingMode: 'COUNTER',
    targetValue: 45,
    stepValue: 15,
    unit: 'min',
    category: 'SALUD',
    type: 'RECURRING',
    icon: 'solar:dumbbell-large-bold-duotone',
  },
  {
    id: 'read-20',
    title: 'Leer 20 páginas',
    trackingMode: 'COUNTER',
    targetValue: 20,
    stepValue: 5,
    unit: 'páginas',
    category: 'ESTUDIO',
    type: 'RECURRING',
    icon: 'solar:book-2-bold-duotone',
  },
  {
    id: 'english-30',
    title: 'Practicar 30 min de inglés',
    trackingMode: 'COUNTER',
    targetValue: 30,
    stepValue: 10,
    unit: 'min',
    category: 'ESTUDIO',
    type: 'RECURRING',
    icon: 'solar:chat-round-line-bold-duotone',
  },
  {
    id: 'exercises-5',
    title: 'Resolver 5 ejercicios',
    trackingMode: 'COUNTER',
    targetValue: 5,
    stepValue: 1,
    unit: 'ejercicios',
    category: 'ESTUDIO',
    type: 'SINGLE',
    icon: 'solar:pen-new-square-bold-duotone',
  },
  {
    id: 'games-3',
    title: 'Ganar 3 partidas',
    trackingMode: 'COUNTER',
    targetValue: 3,
    stepValue: 1,
    unit: 'partidas',
    category: 'HOBBIES',
    type: 'SINGLE',
    icon: 'solar:gamepad-bold-duotone',
  },
  {
    id: 'meditate-10',
    title: 'Meditar 10 minutos',
    trackingMode: 'COUNTER',
    targetValue: 10,
    stepValue: 5,
    unit: 'min',
    category: 'BIENESTAR',
    type: 'RECURRING',
    icon: 'solar:meditation-round-bold-duotone',
  },
]);

const MILESTONE_THRESHOLDS = [25, 50, 75] as const;

const PRIORITY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  CRITICAL: {
    bg: 'bg-theme-accent/15',
    text: 'text-theme-accent',
    border: 'border-theme-accent/40',
  },
  HIGH: {
    bg: 'bg-theme-gold/20',
    text: 'text-theme-text',
    border: 'border-theme-gold/50',
  },
  MEDIUM: {
    bg: 'bg-theme-primary/15',
    text: 'text-theme-primary',
    border: 'border-theme-primary/40',
  },
  LOW: {
    bg: 'bg-theme-elevated',
    text: 'text-theme-text-secondary',
    border: 'border-theme-border',
  },
};

export const ActivitiesPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { activities, filters, loading, completingId, error, conflictNotice } =
    useAppSelector((state) => state.activities);
  const filteredActivities = useAppSelector(selectFilteredActivitiesMemo);
  const summary = useAppSelector(selectActivitiesSummaryMemo);
  const projects = useAppSelector((state) => state.projects.projects);

  // Global scope counts remain stable regardless of active scope filter
  const globalSummary = useMemo(
    () => computeActivitiesSummary(activities),
    [activities],
  );
  const independentCount = useMemo(
    () => selectIndependentActivitiesCount(activities),
    [activities],
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ActivityItem | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'SINGLE' | 'RECURRING'>('SINGLE');
  const [recurrence, setRecurrence] = useState<'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM_DAYS'>('DAILY');
  const [recurrenceInterval, setRecurrenceInterval] = useState(1);
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('MEDIUM');
  const [projectId, setProjectId] = useState<string>('');
  const [assigneeId, setAssigneeId] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');
  const [trackingMode, setTrackingMode] = useState<ActivityTrackingMode>('CHECKLIST');
  const [targetValue, setTargetValue] = useState<string>('');
  const [stepValue, setStepValue] = useState<string>('1');
  const [unit, setUnit] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [showTemplates, setShowTemplates] = useState<boolean>(true);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [dueDateWarning, setDueDateWarning] = useState<string | null>(null);

  // Inline custom +N input state per counter card
  const [customDeltaActivityId, setCustomDeltaActivityId] = useState<string | null>(null);
  const [customDeltaValue, setCustomDeltaValue] = useState<string>('');

  useEffect(() => {
    dispatch(fetchActivities());
    dispatch(fetchProjects());
  }, [dispatch]);

  const selectedProjectMembers = useMemo(() => {
    if (!projectId) return [];
    const proj = projects.find((p) => p.id === projectId);
    return proj?.members ?? [];
  }, [projectId, projects]);

  const resetModal = () => {
    setEditingActivity(null);
    setTitle('');
    setDescription('');
    setType('SINGLE');
    setRecurrence('DAILY');
    setRecurrenceInterval(1);
    setPriority('MEDIUM');
    setProjectId('');
    setAssigneeId('');
    setDueDate('');
    setTrackingMode('CHECKLIST');
    setTargetValue('');
    setStepValue('1');
    setUnit('');
    setCategory('');
    setSelectedTemplateId(null);
    setShowTemplates(true);
    setFieldErrors({});
    setDueDateWarning(null);
  };

  const openCreateModal = () => {
    resetModal();
    const defaultProjectId = filters.scope === 'PROJECT' && filters.projectId ? filters.projectId : '';
    setProjectId(defaultProjectId);
    setIsModalOpen(true);
  };

  const openEditModal = (act: ActivityItem) => {
    setEditingActivity(act);
    setTitle(act.title);
    setDescription(act.description || '');
    setType(act.type);
    setRecurrence(
      act.recurrence && act.recurrence !== 'NONE' ? act.recurrence : 'DAILY',
    );
    setRecurrenceInterval(act.recurrenceInterval || 1);
    setPriority(act.priority);
    setProjectId(act.projectId || '');
    setAssigneeId(act.assigneeId || '');
    setDueDate(act.dueDate ? new Date(act.dueDate).toISOString().slice(0, 10) : '');
    setTrackingMode(act.trackingMode || 'CHECKLIST');
    setTargetValue(act.targetValue != null ? String(act.targetValue) : '');
    setStepValue(act.stepValue != null ? String(act.stepValue) : '1');
    setUnit(act.unit || '');
    setCategory(act.category || '');
    setSelectedTemplateId(null);
    setFieldErrors({});
    setDueDateWarning(null);
    setIsModalOpen(true);
  };

  const applyTemplate = (tpl: QuickGoalTemplate) => {
    setSelectedTemplateId(tpl.id);
    setTrackingMode(tpl.trackingMode);
    setProjectId('');
    setAssigneeId('');
    setTitle(tpl.title);
    setType(tpl.type);
    setRecurrence('DAILY');
    setRecurrenceInterval(1);
    setTargetValue(String(tpl.targetValue));
    setStepValue(String(tpl.stepValue));
    setUnit(tpl.unit);
    setCategory(tpl.category);
    setFieldErrors({});
  };

  const handleScopeChange = (scope: 'ALL' | 'INDEPENDENT' | 'PROJECT') => {
    dispatch(
      setFilters({
        scope,
        ...(scope === 'INDEPENDENT' ? { projectId: undefined } : {}),
      }),
    );
  };

  const handleCategoryChange = (cat: string) => {
    dispatch(setFilters({ category: cat }));
  };

  const handleComplete = async (act: ActivityItem) => {
    if (act.status === 'COMPLETED' || completingId === act.id) return;

    const resultAction = await dispatch(
      completeActivity({ id: act.id, title: act.title }),
    );

    if (completeActivity.fulfilled.match(resultAction)) {
      const data = resultAction.payload.data || {};
      const reward = data.rewards || data.reward || data || {};
      const updatedStats = data.updatedStats || data.userStats || data.updatedUser || {};
      const leveledUp = Boolean(data.leveledUp ?? reward.leveledUp ?? data.levelUp);

      if (leveledUp) {
        triggerLevelUpCelebration();
      } else {
        triggerDopamineConfetti();
      }

      dispatch(
        queueRewardNotification({
          title: act.title,
          xp: Number(reward.xpGained ?? reward.xpEarned ?? data.xpEarned ?? act.xpReward ?? 50),
          coins: Number(reward.coinsGained ?? reward.coinsEarned ?? data.coinsEarned ?? act.coinReward ?? 25),
          leveledUp,
          newLevel: data.newLevel ?? reward.newLevel ?? updatedStats.level,
        }),
      );

      const isCriticalBonus = Boolean(data.isCriticalBonus ?? reward.isCriticalBonus ?? false);
      if (isCriticalBonus) {
        const critXp = Number(data.criticalBonusXp ?? reward.criticalBonusXp ?? 0);
        const critCoins = Number(data.criticalBonusCoins ?? reward.criticalBonusCoins ?? 0);
        dispatch(
          queueRewardNotification({
            title: `¡GOLPE CRÍTICO! +${critXp} XP y +${critCoins} monedas extra`,
            xp: critXp,
            coins: critCoins,
            medalName: 'GOLPE CRÍTICO',
          }),
        );
      }

      const nextXp = reward.newTotalXp ?? updatedStats.xp;
      const nextCoins = reward.newCoins ?? updatedStats.coins;
      const nextLevel = data.newLevel ?? reward.newLevel ?? updatedStats.level;
      const nextStreak =
        data.newStreak ?? reward.streakDays ?? reward.currentStreak ?? updatedStats.currentStreak;

      if (nextXp !== undefined || nextCoins !== undefined) {
        dispatch(
          syncUserStats({
            xp: nextXp,
            level: nextLevel,
            coins: nextCoins,
            currentStreak: nextStreak,
          }),
        );
      }
    }
  };

  const handleProgressUpdate = async (act: ActivityItem, delta: number) => {
    if (completingId === act.id) return;
    if (act.type === 'SINGLE' && act.status === 'COMPLETED') return;
    if (!Number.isFinite(delta) || delta === 0) return;

    try {
      const result = await dispatch(
        updateActivityProgress({ id: act.id, delta }),
      ).unwrap();

      const milestoneBonusXp = Number(
        result.milestoneBonusXp ?? result.progress?.milestoneBonusXp ?? 0,
      );
      const crossedMilestones = result.progress?.crossedMilestones ?? [];

      if (milestoneBonusXp > 0 && !result.completedResult) {
        const milestoneTitle =
          crossedMilestones.length > 0
            ? `¡Hito ${crossedMilestones.join('%, ')}% superado! +${milestoneBonusXp} XP`
            : `¡Hito intermedio superado! +${milestoneBonusXp} XP`;
        dispatch(
          queueRewardNotification({
            title: milestoneTitle,
            xp: milestoneBonusXp,
            coins: 0,
          }),
        );
      }

      if (result.completedResult) {
        const cr = result.completedResult;
        if (cr.leveledUp) {
          triggerLevelUpCelebration();
        } else {
          triggerDopamineConfetti();
        }

        dispatch(
          queueRewardNotification({
            title: act.title,
            xp: Number(cr.xpEarned ?? act.xpReward ?? 50),
            coins: Number(cr.coinsEarned ?? act.coinReward ?? 25),
            leveledUp: Boolean(cr.leveledUp),
            newLevel: cr.newLevel,
          }),
        );

        if (cr.isCriticalBonus === true) {
          const critXp = Number(cr.criticalBonusXp ?? 0);
          const critCoins = Number(cr.criticalBonusCoins ?? 0);
          dispatch(
            queueRewardNotification({
              title: `¡GOLPE CRÍTICO! +${critXp} XP y +${critCoins} monedas extra`,
              xp: critXp,
              coins: critCoins,
              medalName: 'GOLPE CRÍTICO',
            }),
          );
        }

        const uUser = cr.updatedUser ?? result.updatedUser;
        if (uUser) {
          dispatch(
            syncUserStats({
              xp: uUser.xp,
              level: cr.newLevel ?? uUser.level,
              coins: uUser.coins,
              currentStreak: cr.newStreak ?? uUser.currentStreak,
            }),
          );
        }
      } else if (result.updatedUser) {
        dispatch(
          syncUserStats({
            xp: result.updatedUser.xp,
            level: result.updatedUser.level,
            coins: result.updatedUser.coins,
            currentStreak: result.updatedUser.currentStreak,
          }),
        );
      }
    } catch {
      // Slice error state already handles rejected progress updates
    }
  };

  const handleCustomDeltaSubmit = async (act: ActivityItem) => {
    const parsed = parseInt(customDeltaValue, 10);
    if (!Number.isInteger(parsed) || parsed <= 0) return;
    setCustomDeltaActivityId(null);
    setCustomDeltaValue('');
    await handleProgressUpdate(act, parsed);
  };

  const handleSetInProgress = async (act: ActivityItem) => {
    await dispatch(
      updateActivity({
        id: act.id,
        data: { status: 'IN_PROGRESS' },
      }),
    );
  };

  const handleDelete = async (act: ActivityItem) => {
    if (confirm(`¿Seguro que deseas eliminar la actividad "${act.title}"?`)) {
      await dispatch(deleteActivity(act.id));
    }
  };

  const handleSubmitModal = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateActivityForm({
      title,
      description,
      type,
      recurrence: type === 'RECURRING' ? recurrence : 'NONE',
      recurrenceInterval: type === 'RECURRING' ? Number(recurrenceInterval) : 1,
      priority,
      dueDate: dueDate || undefined,
      projectId: projectId || undefined,
      assigneeId: projectId ? assigneeId || undefined : undefined,
      requireProject: false,
      trackingMode,
      targetValue: trackingMode === 'COUNTER' ? targetValue : null,
      stepValue: trackingMode === 'COUNTER' ? stepValue : 1,
      unit: trackingMode === 'COUNTER' ? unit : null,
      category: category || null,
    });

    if (isErr(validation)) {
      setFieldErrors(validation.error);
      return;
    }

    setFieldErrors({});
    setDueDateWarning(validation.value.warnings[0] ?? null);

    if (editingActivity) {
      const res = await dispatch(
        updateActivity({
          id: editingActivity.id,
          data: {
            title: validation.value.title,
            description: validation.value.description,
            type: validation.value.type,
            recurrence:
              validation.value.type === 'RECURRING'
                ? validation.value.recurrence
                : 'NONE',
            recurrenceInterval:
              validation.value.type === 'RECURRING'
                ? validation.value.recurrenceInterval
                : 1,
            priority: validation.value.priority,
            dueDate: dueDate ? new Date(dueDate).toISOString() : null,
            projectId: validation.value.projectId ?? null,
            assigneeId: validation.value.projectId ? assigneeId || null : null,
            trackingMode: validation.value.trackingMode,
            targetValue: validation.value.targetValue,
            stepValue: validation.value.stepValue,
            unit: validation.value.unit,
            category: validation.value.category,
          },
        }),
      );
      if (updateActivity.fulfilled.match(res)) {
        resetModal();
        setIsModalOpen(false);
      }
    } else {
      const res = await dispatch(
        createActivity({
          title: validation.value.title,
          description: validation.value.description,
          type: validation.value.type,
          recurrence:
            validation.value.type === 'RECURRING'
              ? validation.value.recurrence
              : undefined,
          recurrenceInterval:
            validation.value.type === 'RECURRING'
              ? validation.value.recurrenceInterval
              : undefined,
          priority: validation.value.priority,
          projectId: validation.value.projectId ?? null,
          assigneeId: validation.value.projectId ? assigneeId || null : null,
          dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
          trackingMode: validation.value.trackingMode,
          targetValue: validation.value.targetValue,
          stepValue: validation.value.stepValue,
          unit: validation.value.unit,
          category: validation.value.category,
        }),
      );
      if (createActivity.fulfilled.match(res)) {
        resetModal();
        setIsModalOpen(false);
      }
    }
  };

  const activeScope = filters.scope ?? 'ALL';
  const activeCategory = filters.category ?? 'ALL';

  return (
    <div className="space-y-6">
      {/* Top Bento Header with FP Summary */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={springConfig.tactile}
        className="bg-theme-card text-theme-text border border-theme-border p-6 sm:p-8 rounded-3xl shadow-tactile flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-2xl bg-theme-primary/15 border border-theme-primary/30 text-theme-primary text-xs font-black uppercase tracking-wider">
            <PlotyIcon name="solar:target-bold-duotone" size={16} />
            <span>Motor de Actividades, Metas & Hábitos</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-theme-text">
            Actividades & Metas Cuantitativas
          </h2>
          <p className="text-sm text-theme-text-secondary max-w-xl">
            Crea tareas de proyecto o metas independientes con contadores incrementales, supera micro-hitos y desbloquea recompensas dopamínicas en tiempo real.
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={openCreateModal}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-theme-primary hover:opacity-90 text-theme-text-inverse font-black text-sm shadow-tactile-sm transition-all flex-shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Actividad</span>
        </motion.button>
      </motion.div>

      {/* Friendly Recurring 409 Conflict Banner */}
      {conflictNotice && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-theme-gold/15 border-2 border-theme-gold text-theme-text flex items-center justify-between gap-3 text-xs font-black shadow-tactile-sm"
        >
          <div className="flex items-center gap-2.5">
            <Repeat className="w-5 h-5 text-theme-gold shrink-0" />
            <span>{conflictNotice}</span>
          </div>
          <button
            onClick={() => dispatch(clearConflictNotice())}
            className="p-1 rounded-lg hover:bg-theme-elevated text-theme-text cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {/* Backend Error Banner */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-theme-accent/15 border-2 border-theme-accent/40 text-theme-accent flex items-center justify-between gap-3 text-xs font-black"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => dispatch(clearActivitiesError())}
            className="p-1 rounded-lg hover:bg-theme-accent/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {/* FP Metric Summary Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-3xl bg-theme-card text-theme-text shadow-tactile border border-theme-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-theme-elevated flex items-center justify-center text-theme-text">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-theme-text-muted">
              Total
            </p>
            <p className="text-xl font-black text-theme-text">{summary.total}</p>
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-theme-card text-theme-text shadow-tactile border border-theme-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-theme-accent/15 flex items-center justify-center text-theme-accent">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-theme-text-muted">
              Completadas
            </p>
            <p className="text-xl font-black text-theme-accent">
              {summary.completed} ({summary.progressPercent}%)
            </p>
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-theme-card text-theme-text shadow-tactile border border-theme-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-theme-gold/15 flex items-center justify-center text-theme-gold">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-theme-text-muted">
              Pendientes
            </p>
            <p className="text-xl font-black text-theme-text">{summary.pending}</p>
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-theme-card text-theme-text shadow-tactile border border-theme-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-theme-primary/15 flex items-center justify-center text-theme-primary">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-theme-text-muted">
              XP en Juego
            </p>
            <p className="text-xl font-black text-theme-primary">
              +{summary.totalXpAvailable}
            </p>
          </div>
        </div>
      </div>

      {/* Scope Tabs + Category Filter Bar */}
      <div className="p-4 rounded-3xl bg-theme-card shadow-tactile border border-theme-border space-y-4">
        {/* Top Segmented Scope Selector */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-theme-elevated border border-theme-border flex-wrap">
            <button
              type="button"
              onClick={() => handleScopeChange('ALL')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeScope === 'ALL'
                  ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                  : 'text-theme-text-secondary hover:text-theme-text hover:bg-theme-card/60'
              }`}
            >
              <PlotyIcon name="solar:layers-minimalistic-bold-duotone" size={16} />
              <span>Todas</span>
              <span
                className={`px-1.5 py-0.5 rounded-lg text-[10px] font-black ${
                  activeScope === 'ALL'
                    ? 'bg-theme-text-inverse/20 text-theme-text-inverse'
                    : 'bg-theme-card text-theme-text-muted'
                }`}
              >
                {globalSummary.total}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleScopeChange('INDEPENDENT')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeScope === 'INDEPENDENT'
                  ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                  : 'text-theme-text-secondary hover:text-theme-text hover:bg-theme-card/60'
              }`}
            >
              <PlotyIcon name="solar:target-bold-duotone" size={16} />
              <span>Metas Independientes</span>
              <span
                className={`px-1.5 py-0.5 rounded-lg text-[10px] font-black ${
                  activeScope === 'INDEPENDENT'
                    ? 'bg-theme-text-inverse/20 text-theme-text-inverse'
                    : 'bg-theme-card text-theme-text-muted'
                }`}
              >
                {independentCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleScopeChange('PROJECT')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activeScope === 'PROJECT'
                  ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                  : 'text-theme-text-secondary hover:text-theme-text hover:bg-theme-card/60'
              }`}
            >
              <PlotyIcon name="solar:box-bold-duotone" size={16} />
              <span>De Proyectos</span>
              <span
                className={`px-1.5 py-0.5 rounded-lg text-[10px] font-black ${
                  activeScope === 'PROJECT'
                    ? 'bg-theme-text-inverse/20 text-theme-text-inverse'
                    : 'bg-theme-card text-theme-text-muted'
                }`}
              >
                {globalSummary.projectCount}
              </span>
            </button>
          </div>

          {projects.length > 0 && activeScope !== 'INDEPENDENT' && (
            <div className="flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-theme-text-muted shrink-0" />
              <select
                value={filters.projectId || ''}
                onChange={(e) => {
                  const val = e.target.value || undefined;
                  dispatch(
                    setFilters({
                      projectId: val,
                      ...(val ? { scope: 'PROJECT' } : {}),
                    }),
                  );
                }}
                className="px-3 py-2 rounded-xl bg-theme-elevated border border-theme-border text-theme-text text-xs font-bold focus:outline-none focus:border-theme-primary"
              >
                <option value="">Todos los Proyectos</option>
                {projects.map((proj) => (
                  <option key={proj.id} value={proj.id}>
                    {proj.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Compact Category Filter Pills */}
        <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-theme-border">
          <span className="text-[11px] font-black uppercase tracking-wider text-theme-text-muted mr-1.5">
            Categoría:
          </span>
          {CATEGORY_OPTIONS.map((cat) => {
            const isActive = activeCategory === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => handleCategoryChange(cat.value)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-theme-primary text-theme-text-inverse border-theme-primary shadow-sm'
                    : 'bg-theme-elevated text-theme-text-secondary border-theme-border hover:text-theme-text hover:border-theme-primary/50'
                }`}
              >
                <PlotyIcon name={cat.icon} size={15} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Type & Priority Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-theme-border">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-black uppercase tracking-wider text-theme-text-muted mr-1.5">
              Tipo:
            </span>
            {(['ALL', 'SINGLE', 'RECURRING'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => dispatch(setFilters({ type: t }))}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  filters.type === t
                    ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                    : 'bg-theme-elevated text-theme-text-secondary hover:text-theme-text'
                }`}
              >
                {t === 'ALL' ? 'Todos' : t === 'SINGLE' ? 'Únicas' : 'Recurrentes'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-black uppercase tracking-wider text-theme-text-muted mr-1.5">
              Prioridad:
            </span>
            {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => dispatch(setFilters({ priority: p }))}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  filters.priority === p
                    ? 'bg-theme-primary text-theme-text-inverse shadow-sm'
                    : 'bg-theme-elevated text-theme-text-secondary hover:text-theme-text'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Activities Grid */}
      {loading && activities.length === 0 ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-3 border-theme-primary border-t-transparent" />
        </div>
      ) : filteredActivities.length === 0 ? (
        <div className="bg-theme-card text-theme-text border border-theme-border p-12 rounded-3xl shadow-tactile text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-theme-elevated text-theme-primary flex items-center justify-center mx-auto">
            <PlotyIcon name="solar:target-bold-duotone" size={32} />
          </div>
          <h3 className="text-base font-black text-theme-text">
            No hay actividades con este filtro
          </h3>
          <p className="text-xs text-theme-text-secondary max-w-sm mx-auto">
            Prueba cambiando los filtros seleccionados o crea una nueva meta independiente para comenzar a sumar XP.
          </p>
        </div>
      ) : (
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredActivities.map((act) => {
            const isCompleted = act.status === 'COMPLETED';
            const isPending = act.status === 'PENDING';
            const isInProgress = act.status === 'IN_PROGRESS';
            const isRecurring = act.type === 'RECURRING';
            const isCounter =
              act.trackingMode === 'COUNTER' &&
              typeof act.targetValue === 'number' &&
              act.targetValue > 0;
            const priorityStyle = PRIORITY_COLORS[act.priority] || PRIORITY_COLORS.LOW;
            const categoryInfo = act.category ? CATEGORY_META[act.category] : null;

            const currentVal = act.currentValue ?? 0;
            const targetVal = act.targetValue ?? 1;
            const stepVal = act.stepValue && act.stepValue > 0 ? act.stepValue : 1;
            const unitLabel = act.unit || 'unidades';
            const progressPercent = isCounter
              ? Math.min(100, Math.max(0, Math.round((currentVal / targetVal) * 100)))
              : 0;
            const counterDisabled =
              completingId === act.id || (act.type === 'SINGLE' && isCompleted);
            const isCustomOpen = customDeltaActivityId === act.id;

            return (
              <StaggerItem key={act.id}>
                <BentoSpringCard
                  className={`p-6 rounded-3xl shadow-tactile border-2 flex flex-col justify-between h-full transition-all bg-theme-card text-theme-text ${
                    isCompleted
                      ? 'border-theme-border opacity-80'
                      : isInProgress
                        ? 'border-theme-primary/70'
                        : 'border-theme-border hover:border-theme-primary'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Header: Priority, Type & CRUD Controls */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-xl border ${priorityStyle.bg} ${priorityStyle.text} ${priorityStyle.border}`}
                        >
                          {act.priority}
                        </span>

                        {isRecurring && (
                          <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-xl bg-theme-accent/15 text-theme-accent border border-theme-accent/30">
                            <Repeat className="w-3 h-3" />
                            {act.recurrence}
                          </span>
                        )}

                        {isCounter && (
                          <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-xl bg-theme-primary/15 text-theme-primary border border-theme-primary/30">
                            <PlotyIcon name="solar:chart-square-bold-duotone" size={12} />
                            Contador
                          </span>
                        )}

                        {isInProgress && (
                          <span className="text-[10px] font-black uppercase px-2 py-1 rounded-xl bg-theme-primary/15 text-theme-primary">
                            En progreso
                          </span>
                        )}
                      </div>

                      {/* Edit & Delete Buttons */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditModal(act)}
                          title="Editar actividad"
                          className="p-1.5 rounded-xl hover:bg-theme-primary/15 text-theme-text-muted hover:text-theme-primary transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(act)}
                          title="Eliminar actividad"
                          className="p-1.5 rounded-xl hover:bg-theme-accent/15 text-theme-text-muted hover:text-theme-accent transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Scope (Independent vs Project), Category & Assignee Tags */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {act.project ? (
                        <span
                          className="text-[10px] font-bold px-2.5 py-1 rounded-xl flex items-center gap-1.5 border border-theme-border bg-theme-elevated text-theme-text"
                          style={{
                            borderColor: act.project.colorHex
                              ? `${act.project.colorHex}55`
                              : undefined,
                          }}
                        >
                          <PlotyIcon
                            name={act.project.icon}
                            size={14}
                            className="text-theme-primary shrink-0"
                          />
                          <span className="truncate max-w-[120px]">{act.project.name}</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-black px-2.5 py-1 rounded-xl flex items-center gap-1.5 border border-theme-primary/30 bg-theme-primary/10 text-theme-primary">
                          <PlotyIcon name="solar:target-bold-duotone" size={13} />
                          <span>Meta Independiente</span>
                        </span>
                      )}

                      {categoryInfo && (
                        <span className="text-[10px] font-black px-2.5 py-1 rounded-xl flex items-center gap-1 border border-theme-border bg-theme-elevated text-theme-text-secondary">
                          <PlotyIcon
                            name={categoryInfo.icon}
                            size={13}
                            className="text-theme-gold shrink-0"
                          />
                          <span>{categoryInfo.label}</span>
                        </span>
                      )}

                      {act.assignee && (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-xl bg-theme-elevated text-theme-text-secondary border border-theme-border flex items-center gap-1">
                          <UserIcon className="w-3 h-3" />
                          {act.assignee.username}
                        </span>
                      )}
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h4
                        className={`text-base font-black leading-snug line-clamp-2 ${
                          isCompleted
                            ? 'line-through text-theme-text-muted'
                            : 'text-theme-text'
                        }`}
                      >
                        {act.title}
                      </h4>
                      {act.description && (
                        <p className="text-xs text-theme-text-secondary line-clamp-2 mt-1">
                          {act.description}
                        </p>
                      )}
                    </div>

                    {/* Counter Progress Bar with Micro-Milestones (25%, 50%, 75%) */}
                    {isCounter && (
                      <div className="p-3.5 rounded-2xl bg-theme-elevated border border-theme-border space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-black text-theme-text">
                            {currentVal.toLocaleString()} / {targetVal.toLocaleString()}{' '}
                            <span className="text-theme-text-secondary font-bold">
                              {unitLabel}
                            </span>
                          </span>
                          <span className="font-black text-theme-primary">
                            {progressPercent}%
                          </span>
                        </div>

                        {/* Animated Fluid Progress Track */}
                        <div className="relative h-3 w-full rounded-full bg-theme-canvas border border-theme-border overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={springConfig.tactile}
                            className={`h-full rounded-full ${
                              progressPercent >= 100
                                ? 'bg-theme-accent'
                                : 'bg-theme-primary'
                            }`}
                          />
                          {/* Milestone Tick Marks on Track */}
                          {MILESTONE_THRESHOLDS.map((ms) => (
                            <div
                              key={ms}
                              style={{ left: `${ms}%` }}
                              className={`absolute top-0 bottom-0 w-0.5 -translate-x-1/2 pointer-events-none ${
                                progressPercent >= ms
                                  ? 'bg-theme-gold'
                                  : 'bg-theme-border'
                              }`}
                            />
                          ))}
                        </div>

                        {/* Micro-Milestone Badges */}
                        <div className="flex items-center justify-between text-[10px] font-black">
                          {MILESTONE_THRESHOLDS.map((ms) => {
                            const reached = progressPercent >= ms;
                            return (
                              <span
                                key={ms}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border transition-colors ${
                                  reached
                                    ? 'bg-theme-gold/20 text-theme-text border-theme-gold'
                                    : 'bg-theme-card text-theme-text-muted border-theme-border'
                                }`}
                              >
                                <PlotyIcon
                                  name={
                                    reached
                                      ? 'solar:star-shine-bold-duotone'
                                      : 'solar:star-bold-duotone'
                                  }
                                  size={11}
                                  className={
                                    reached ? 'text-theme-gold' : 'text-theme-text-muted'
                                  }
                                />
                                <span>{ms}%</span>
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Due Date & Rewards */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1 text-xs font-black text-theme-primary bg-theme-primary/15 px-2.5 py-1 rounded-xl">
                          <Sparkles className="w-3 h-3" /> +{act.xpReward} XP
                        </span>
                        <span className="flex items-center gap-1 text-xs font-black text-theme-gold bg-theme-gold/15 px-2.5 py-1 rounded-xl border border-theme-gold/30">
                          <Coins className="w-3 h-3" /> +{act.coinReward}
                        </span>
                      </div>

                      {act.dueDate && (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-theme-text-muted">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(act.dueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Footer: Counter Tactile Controls OR Checklist Actions */}
                  <div className="mt-5 pt-4 border-t border-theme-border space-y-2">
                    {isCounter ? (
                      <>
                        {act.type === 'SINGLE' && isCompleted ? (
                          <div className="w-full py-2.5 px-4 rounded-2xl bg-theme-accent/15 text-theme-accent font-black text-xs tracking-wider flex items-center justify-center gap-2 border border-theme-accent/30">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>¡Meta Completada con Éxito!</span>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-2">
                              {/* Primary +stepValue button */}
                              <motion.button
                                whileHover={{ scale: counterDisabled ? 1 : 1.02 }}
                                whileTap={{ scale: counterDisabled ? 1 : 0.97 }}
                                type="button"
                                disabled={counterDisabled}
                                onClick={() => handleProgressUpdate(act, stepVal)}
                                className="flex-1 py-2.5 px-3.5 rounded-2xl bg-theme-primary hover:opacity-90 text-theme-text-inverse font-black text-xs tracking-wide flex items-center justify-center gap-1.5 shadow-tactile-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {completingId === act.id ? (
                                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-theme-text-inverse border-t-transparent" />
                                ) : (
                                  <>
                                    <Plus className="w-4 h-4" />
                                    <span>
                                      +{stepVal.toLocaleString()} {unitLabel}
                                    </span>
                                  </>
                                )}
                              </motion.button>

                              {/* Compact - button (enabled when currentVal > 0) */}
                              <button
                                type="button"
                                title={`Restar ${stepVal} ${unitLabel}`}
                                disabled={counterDisabled || currentVal <= 0}
                                onClick={() => handleProgressUpdate(act, -stepVal)}
                                className="p-2.5 rounded-2xl bg-theme-elevated border border-theme-border text-theme-text hover:border-theme-accent hover:text-theme-accent font-black transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                <Minus className="w-4 h-4" />
                              </button>

                              {/* Compact +N custom popover toggle */}
                              <button
                                type="button"
                                title="Ingresar avance personalizado"
                                disabled={counterDisabled}
                                onClick={() => {
                                  if (isCustomOpen) {
                                    setCustomDeltaActivityId(null);
                                    setCustomDeltaValue('');
                                  } else {
                                    setCustomDeltaActivityId(act.id);
                                    setCustomDeltaValue('');
                                  }
                                }}
                                className={`px-3 py-2.5 rounded-2xl border font-black text-xs transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                                  isCustomOpen
                                    ? 'bg-theme-primary text-theme-text-inverse border-theme-primary'
                                    : 'bg-theme-elevated border-theme-border text-theme-text hover:border-theme-primary hover:text-theme-primary'
                                }`}
                              >
                                +N
                              </button>
                            </div>

                            {/* Inline +N Mini Input */}
                            <AnimatePresence>
                              {isCustomOpen && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="overflow-hidden"
                                >
                                  <div className="flex items-center gap-2 pt-1.5">
                                    <input
                                      type="number"
                                      min={1}
                                      step={1}
                                      value={customDeltaValue}
                                      onChange={(e) => setCustomDeltaValue(e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          e.preventDefault();
                                          handleCustomDeltaSubmit(act);
                                        }
                                      }}
                                      placeholder={`Ej. ${stepVal * 2}`}
                                      className="flex-1 px-3 py-2 rounded-xl bg-theme-elevated border border-theme-border text-theme-text text-xs font-bold focus:outline-none focus:border-theme-primary"
                                    />
                                    <button
                                      type="button"
                                      disabled={
                                        counterDisabled ||
                                        !customDeltaValue ||
                                        Number(customDeltaValue) <= 0
                                      }
                                      onClick={() => handleCustomDeltaSubmit(act)}
                                      className="px-3 py-2 rounded-xl bg-theme-primary text-theme-text-inverse font-black text-xs flex items-center gap-1 cursor-pointer disabled:opacity-40"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      <span>Sumar</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setCustomDeltaActivityId(null);
                                        setCustomDeltaValue('');
                                      }}
                                      className="p-2 rounded-xl bg-theme-elevated border border-theme-border text-theme-text-muted hover:text-theme-text cursor-pointer"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>

                            {(isPending || isInProgress) && (
                              <button
                                type="button"
                                onClick={() => navigate(`/neuro?activityId=${act.id}`)}
                                title="Iniciar Sprint de Enfoque (Noradrenalina) para esta meta"
                                className="w-full py-2 px-3 rounded-2xl bg-theme-elevated hover:bg-theme-primary/15 text-theme-text hover:text-theme-primary border border-theme-border hover:border-theme-primary/40 font-black text-[11px] tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                              >
                                <PlotyIcon
                                  name="solar:stopwatch-bold-duotone"
                                  size={16}
                                  className="text-theme-primary"
                                />
                                <span>Enfocar</span>
                              </button>
                            )}
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        {(isPending || isInProgress) && (
                          <div className="flex items-center gap-2">
                            {isPending && (
                              <button
                                type="button"
                                onClick={() => handleSetInProgress(act)}
                                className="flex-1 py-2 px-3 rounded-2xl bg-theme-primary/15 hover:bg-theme-primary/25 text-theme-primary font-black text-[11px] tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                              >
                                <Play className="w-3.5 h-3.5" />
                                <span>Marcar En Progreso</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => navigate(`/neuro?activityId=${act.id}`)}
                              title="Iniciar Sprint de Enfoque (Noradrenalina) para esta actividad"
                              className={`${
                                isPending ? 'shrink-0 px-3.5' : 'w-full px-3'
                              } py-2 rounded-2xl bg-theme-elevated hover:bg-theme-primary/15 text-theme-text hover:text-theme-primary border border-theme-border hover:border-theme-primary/40 font-black text-[11px] tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer`}
                            >
                              <PlotyIcon
                                name="solar:stopwatch-bold-duotone"
                                size={16}
                                className="text-theme-primary"
                              />
                              <span>Enfocar</span>
                            </button>
                          </div>
                        )}

                        <motion.button
                          whileHover={{ scale: isCompleted ? 1 : 1.02 }}
                          whileTap={{ scale: isCompleted ? 1 : 0.98 }}
                          onClick={() => handleComplete(act)}
                          disabled={isCompleted || completingId === act.id}
                          className={`w-full py-2.5 px-4 rounded-2xl font-black text-xs tracking-wider flex items-center justify-center gap-2 shadow-tactile-sm transition-all cursor-pointer ${
                            isCompleted
                              ? 'bg-theme-accent/15 text-theme-accent border border-theme-accent/30 cursor-default'
                              : 'bg-theme-primary hover:opacity-90 text-theme-text-inverse'
                          }`}
                        >
                          {completingId === act.id ? (
                            <span className="animate-spin rounded-full h-4 w-4 border-2 border-theme-text-inverse border-t-transparent" />
                          ) : isCompleted ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-theme-accent" />
                              <span>¡Completada con Éxito!</span>
                            </>
                          ) : (
                            <>
                              <Award className="w-4 h-4 text-theme-gold" />
                              <span>Completar y Reclamar Recompensas</span>
                            </>
                          )}
                        </motion.button>
                      </>
                    )}
                  </div>
                </BentoSpringCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      {/* Create / Edit Activity Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-theme-canvas/75 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={springConfig.tactile}
              className="bg-theme-card text-theme-text border border-theme-border w-full max-w-xl rounded-3xl shadow-tactile p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-theme-primary/15 text-theme-primary flex items-center justify-center">
                    <PlotyIcon name="solar:stars-minimalistic-bold-duotone" size={20} />
                  </div>
                  <h3 className="text-xl font-black text-theme-text">
                    {editingActivity ? 'Editar Actividad' : 'Crear Nueva Actividad'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetModal();
                    setIsModalOpen(false);
                  }}
                  className="p-1.5 rounded-xl hover:bg-theme-elevated text-theme-text-muted hover:text-theme-text cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Templates Section (1-click Independent Goals) */}
              {!editingActivity && (
                <div className="rounded-2xl bg-theme-elevated border border-theme-border p-3.5 space-y-3">
                  <button
                    type="button"
                    onClick={() => setShowTemplates((prev) => !prev)}
                    className="w-full flex items-center justify-between text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <PlotyIcon
                        name="solar:bolt-bold-duotone"
                        size={18}
                        className="text-theme-gold"
                      />
                      <span className="text-xs font-black uppercase tracking-wider text-theme-text">
                        Plantillas de Metas Independientes (1 clic)
                      </span>
                    </div>
                    {showTemplates ? (
                      <ChevronUp className="w-4 h-4 text-theme-text-muted" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-theme-text-muted" />
                    )}
                  </button>

                  <AnimatePresence initial={false}>
                    {showTemplates && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {QUICK_GOAL_TEMPLATES.map((tpl) => {
                            const isSelected = selectedTemplateId === tpl.id;
                            return (
                              <button
                                key={tpl.id}
                                type="button"
                                onClick={() => applyTemplate(tpl)}
                                className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-theme-primary/15 border-theme-primary text-theme-text shadow-sm'
                                    : 'bg-theme-card border-theme-border text-theme-text hover:border-theme-primary/50'
                                }`}
                              >
                                <div className="w-8 h-8 rounded-xl bg-theme-elevated border border-theme-border flex items-center justify-center text-theme-primary shrink-0">
                                  <PlotyIcon name={tpl.icon} size={18} />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-black truncate text-theme-text">
                                    {tpl.title}
                                  </p>
                                  <p className="text-[10px] font-bold text-theme-text-muted truncate">
                                    +{tpl.stepValue} {tpl.unit} ·{' '}
                                    {CATEGORY_META[tpl.category]?.label || tpl.category}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              <form onSubmit={handleSubmitModal} noValidate className="space-y-4">
                {/* Tracking Mode Selector: CHECKLIST vs COUNTER */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-theme-text mb-1.5">
                    Modo de Seguimiento
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setTrackingMode('CHECKLIST');
                        setSelectedTemplateId(null);
                      }}
                      className={`p-3 rounded-2xl border-2 font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        trackingMode === 'CHECKLIST'
                          ? 'bg-theme-primary text-theme-text-inverse border-theme-primary shadow-sm'
                          : 'bg-theme-elevated text-theme-text-secondary border-theme-border hover:text-theme-text'
                      }`}
                    >
                      <PlotyIcon name="solar:check-circle-bold-duotone" size={18} />
                      <span>Tarea Checklist</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTrackingMode('COUNTER')}
                      className={`p-3 rounded-2xl border-2 font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        trackingMode === 'COUNTER'
                          ? 'bg-theme-primary text-theme-text-inverse border-theme-primary shadow-sm'
                          : 'bg-theme-elevated text-theme-text-secondary border-theme-border hover:text-theme-text'
                      }`}
                    >
                      <PlotyIcon name="solar:chart-square-bold-duotone" size={18} />
                      <span>Meta Cuantitativa (Contador)</span>
                    </button>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-theme-text mb-1">
                    Título de la Actividad *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (fieldErrors.title) setFieldErrors({ ...fieldErrors, title: '' });
                    }}
                    placeholder={
                      trackingMode === 'COUNTER'
                        ? 'ej. Caminar 8,000 pasos diarios'
                        : 'ej. Leer 30 minutos de documentación técnica'
                    }
                    className={`w-full px-4 py-2.5 rounded-2xl bg-theme-elevated text-theme-text border-2 focus:outline-none text-xs font-medium ${
                      fieldErrors.title
                        ? 'border-theme-accent'
                        : 'border-theme-border focus:border-theme-primary'
                    }`}
                  />
                  {fieldErrors.title && (
                    <p className="mt-1 text-[11px] font-bold text-theme-accent">
                      {fieldErrors.title}
                    </p>
                  )}
                </div>

                {/* Counter Config Fields */}
                {trackingMode === 'COUNTER' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="p-4 rounded-2xl bg-theme-primary/10 border border-theme-primary/30 space-y-3"
                  >
                    <div className="flex items-center gap-2 text-xs font-black text-theme-primary uppercase tracking-wider">
                      <PlotyIcon name="solar:target-bold-duotone" size={16} />
                      <span>Configuración de Contador Cuantitativo</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-black uppercase text-theme-text mb-1">
                          Objetivo *
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={1000000}
                          value={targetValue}
                          onChange={(e) => {
                            setTargetValue(e.target.value);
                            if (fieldErrors.targetValue) {
                              setFieldErrors({ ...fieldErrors, targetValue: '' });
                            }
                          }}
                          placeholder="ej. 8000"
                          className={`w-full px-3 py-2 rounded-xl bg-theme-card text-theme-text border-2 text-xs font-bold focus:outline-none ${
                            fieldErrors.targetValue
                              ? 'border-theme-accent'
                              : 'border-theme-border focus:border-theme-primary'
                          }`}
                        />
                        {fieldErrors.targetValue && (
                          <p className="mt-1 text-[10px] font-bold text-theme-accent">
                            {fieldErrors.targetValue}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-[11px] font-black uppercase text-theme-text mb-1">
                          Incremento rápido *
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={stepValue}
                          onChange={(e) => {
                            setStepValue(e.target.value);
                            if (fieldErrors.stepValue) {
                              setFieldErrors({ ...fieldErrors, stepValue: '' });
                            }
                          }}
                          placeholder="ej. 1000"
                          className={`w-full px-3 py-2 rounded-xl bg-theme-card text-theme-text border-2 text-xs font-bold focus:outline-none ${
                            fieldErrors.stepValue
                              ? 'border-theme-accent'
                              : 'border-theme-border focus:border-theme-primary'
                          }`}
                        />
                        {fieldErrors.stepValue && (
                          <p className="mt-1 text-[10px] font-bold text-theme-accent">
                            {fieldErrors.stepValue}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-[11px] font-black uppercase text-theme-text mb-1">
                          Unidad *
                        </label>
                        <input
                          type="text"
                          value={unit}
                          onChange={(e) => {
                            setUnit(e.target.value);
                            if (fieldErrors.unit) {
                              setFieldErrors({ ...fieldErrors, unit: '' });
                            }
                          }}
                          placeholder="pasos, vasos, min..."
                          className={`w-full px-3 py-2 rounded-xl bg-theme-card text-theme-text border-2 text-xs font-bold focus:outline-none ${
                            fieldErrors.unit
                              ? 'border-theme-accent'
                              : 'border-theme-border focus:border-theme-primary'
                          }`}
                        />
                        {fieldErrors.unit && (
                          <p className="mt-1 text-[10px] font-bold text-theme-accent">
                            {fieldErrors.unit}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Description */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-theme-text mb-1">
                    Descripción (Opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Detalles específicos..."
                    className="w-full px-4 py-2 rounded-2xl bg-theme-elevated text-theme-text border-2 border-theme-border focus:border-theme-primary focus:outline-none text-xs font-medium resize-none"
                  />
                </div>

                {/* Type: Single vs Recurring Toggle */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-theme-text mb-1.5">
                    Modalidad de la Actividad
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setType('SINGLE')}
                      className={`p-3 rounded-2xl border-2 font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        type === 'SINGLE'
                          ? 'bg-theme-primary text-theme-text-inverse border-theme-primary shadow-sm'
                          : 'bg-theme-elevated text-theme-text-secondary border-theme-border hover:text-theme-text'
                      }`}
                    >
                      <CheckSquare className="w-4 h-4" />
                      <span>Tarea Única</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setType('RECURRING')}
                      className={`p-3 rounded-2xl border-2 font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        type === 'RECURRING'
                          ? 'bg-theme-accent text-theme-text-inverse border-theme-accent shadow-sm'
                          : 'bg-theme-elevated text-theme-text-secondary border-theme-border hover:text-theme-text'
                      }`}
                    >
                      <Repeat className="w-4 h-4" />
                      <span>Hábito Recurrente</span>
                    </button>
                  </div>
                </div>

                {/* Recurrence Sub-Options */}
                {type === 'RECURRING' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="p-4 rounded-2xl bg-theme-accent/10 border border-theme-accent/30 space-y-3"
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-black uppercase text-theme-accent mb-1">
                          Frecuencia de Ciclo
                        </label>
                        <select
                          value={recurrence}
                          onChange={(e) =>
                            setRecurrence(
                              e.target.value as 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM_DAYS',
                            )
                          }
                          className="w-full px-3 py-2 rounded-xl bg-theme-card text-theme-text border border-theme-accent/30 text-xs font-bold focus:outline-none"
                        >
                          <option value="DAILY">Diario</option>
                          <option value="WEEKLY">Semanal</option>
                          <option value="MONTHLY">Mensual</option>
                          <option value="CUSTOM_DAYS">Días Personalizados</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-black uppercase text-theme-accent mb-1">
                          Intervalo (1-365)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={365}
                          value={recurrenceInterval}
                          onChange={(e) => setRecurrenceInterval(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl bg-theme-card text-theme-text border border-theme-accent/30 text-xs font-bold focus:outline-none"
                        />
                      </div>
                    </div>
                    {fieldErrors.recurrenceInterval && (
                      <p className="text-[11px] font-bold text-theme-accent">
                        {fieldErrors.recurrenceInterval}
                      </p>
                    )}
                  </motion.div>
                )}

                {/* Priority Selection */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-theme-text mb-1.5">
                    Prioridad & Multiplicador
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`py-2 rounded-xl text-[11px] font-black border-2 transition-all cursor-pointer ${
                          priority === p
                            ? 'bg-theme-primary text-theme-text-inverse border-theme-primary shadow-sm'
                            : 'bg-theme-elevated border-theme-border text-theme-text-secondary hover:text-theme-text'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Category & Optional Project Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-theme-text mb-1">
                      Categoría (Opcional)
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-2xl bg-theme-elevated text-theme-text border-2 border-theme-border focus:border-theme-primary text-xs font-bold focus:outline-none"
                    >
                      <option value="">Sin categoría específica</option>
                      {CATEGORY_OPTIONS.filter((c) => c.value !== 'ALL').map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-theme-text mb-1">
                      Proyecto (Opcional)
                    </label>
                    <select
                      value={projectId}
                      onChange={(e) => {
                        setProjectId(e.target.value);
                        setAssigneeId('');
                        if (fieldErrors.projectId) {
                          setFieldErrors({ ...fieldErrors, projectId: '' });
                        }
                      }}
                      className={`w-full px-3 py-2 rounded-2xl bg-theme-elevated text-theme-text border-2 text-xs font-bold focus:outline-none ${
                        fieldErrors.projectId
                          ? 'border-theme-accent'
                          : 'border-theme-border focus:border-theme-primary'
                      }`}
                    >
                      <option value="">Sin proyecto — Meta Independiente</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.projectId && (
                      <p className="mt-1 text-[11px] font-bold text-theme-accent">
                        {fieldErrors.projectId}
                      </p>
                    )}
                  </div>
                </div>

                {/* Due Date */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-theme-text mb-1">
                    Fecha Límite (Opcional)
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => {
                      setDueDate(e.target.value);
                      if (e.target.value) {
                        const d = new Date(e.target.value);
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        setDueDateWarning(
                          d.getTime() < today.getTime()
                            ? 'La fecha límite está en el pasado (aparecerá como atrasada).'
                            : null,
                        );
                      } else {
                        setDueDateWarning(null);
                      }
                    }}
                    className="w-full px-3 py-2 rounded-2xl bg-theme-elevated text-theme-text border-2 border-theme-border focus:border-theme-primary text-xs font-bold focus:outline-none"
                  />
                </div>

                {/* Non-blocking Past Due Date Warning */}
                {dueDateWarning && (
                  <div className="p-2.5 rounded-xl bg-theme-gold/20 border border-theme-gold text-theme-text flex items-center gap-2 text-[11px] font-bold">
                    <AlertTriangle className="w-4 h-4 text-theme-gold shrink-0" />
                    <span>{dueDateWarning}</span>
                  </div>
                )}

                {/* Assignee Selector when project has members */}
                {selectedProjectMembers.length > 0 && (
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-theme-text mb-1">
                      Responsable del Equipo (Opcional)
                    </label>
                    <select
                      value={assigneeId}
                      onChange={(e) => setAssigneeId(e.target.value)}
                      className="w-full px-3 py-2 rounded-2xl bg-theme-elevated text-theme-text border-2 border-theme-border focus:border-theme-primary text-xs font-bold focus:outline-none"
                    >
                      <option value="">Sin asignar específico</option>
                      {selectedProjectMembers.map((m) => {
                        const uid = m.user?.id || m.userId || '';
                        const uname = m.user?.username || 'Miembro';
                        return (
                          <option key={m.id} value={uid}>
                            {uname} ({m.role})
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-theme-border">
                  <button
                    type="button"
                    onClick={() => {
                      resetModal();
                      setIsModalOpen(false);
                    }}
                    className="px-4 py-2.5 rounded-2xl border-2 border-theme-border text-theme-text font-bold text-xs hover:bg-theme-elevated cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-2xl bg-theme-primary text-theme-text-inverse font-black text-xs shadow-tactile-sm hover:opacity-90 cursor-pointer"
                  >
                    {editingActivity ? 'Guardar Cambios' : 'Guardar Actividad'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
