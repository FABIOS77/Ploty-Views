import React, { useEffect, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchLeaderboard,
  type LeagueTier,
} from '../../store/slices/gamificationSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { PlotyIcon } from '../../components/PlotyIcon';
import {
  CompetitiveLeaderboard,
  LEAGUE_TIERS_LIST,
  resolveLeagueFromXp,
} from '../../components/ranking/CompetitiveLeaderboard';

export const RankingPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { leaderboardPeriod, myStanding } = useAppSelector(
    (state) => state.gamification,
  );
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchLeaderboard({ period: leaderboardPeriod }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  const currentLeague: LeagueTier | null = useMemo(() => {
    if (myStanding?.league) return myStanding.league;
    if (typeof user?.xp === 'number') return resolveLeagueFromXp(user.xp);
    return null;
  }, [myStanding?.league, user?.xp]);

  return (
    <div className="min-h-full bg-theme-canvas px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Inspiring Arena Header */}
        <header className="rounded-2xl border border-theme-border bg-theme-card p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-theme-gold/40 bg-theme-gold/15 text-theme-gold">
                <PlotyIcon name="solar:cup-star-bold-duotone" size={28} />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-theme-text sm:text-2xl">
                  Arena de Ligas y Ranking
                </h1>
                <p className="mt-1 text-sm text-theme-text-secondary">
                  Compite de forma sana cada semana o en el tablero histórico, asciende de liga con tu XP y conquista el podio.
                </p>
              </div>
            </div>

            {user && (
              <div className="flex shrink-0 items-center gap-3 rounded-xl border border-theme-border bg-theme-elevated px-3.5 py-2.5">
                <PlotyIcon
                  name="solar:bolt-bold-duotone"
                  size={20}
                  className="text-theme-gold"
                />
                <div>
                  <div className="text-[11px] font-medium text-theme-text-muted">
                    Tu XP acumulado
                  </div>
                  <div className="text-sm font-bold text-theme-text">
                    {user.xp.toLocaleString()} XP
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Compact 5-League Explanatory Tier Bar */}
        <section aria-label="Niveles de Ligas" className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="flex items-center gap-2 text-xs font-bold tracking-wider text-theme-text-secondary uppercase">
              <PlotyIcon
                name="solar:shield-star-bold-duotone"
                size={16}
                className="text-theme-primary"
              />
              <span>Sistema de Ligas</span>
            </h2>
            <span className="text-xs text-theme-text-muted">
              Umbrales de XP por período
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {LEAGUE_TIERS_LIST.map((league) => {
              const isCurrent = currentLeague === league.tier;

              return (
                <div
                  key={league.tier}
                  className={`relative flex items-center gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
                    isCurrent
                      ? 'border-theme-primary bg-theme-primary/10'
                      : 'border-theme-border bg-theme-card'
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${league.badgeClass}`}
                  >
                    <PlotyIcon
                      name={league.icon}
                      size={22}
                      className={league.iconClass}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-bold text-theme-text">
                        {league.label}
                      </span>
                      {isCurrent && (
                        <span className="rounded-full bg-theme-primary px-1.5 py-0.5 text-[10px] font-bold text-theme-text-inverse">
                          Actual
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-medium text-theme-text-secondary">
                      {league.thresholdLabel}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Competitive Leaderboard Component */}
        <CompetitiveLeaderboard />
      </div>
    </div>
  );
};

export default RankingPage;
