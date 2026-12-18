import { ArrowRight, BellRing, CheckCircle2, Flame, Target } from 'lucide-react';
import type { SmartAlert } from '../types';

interface SmartAlertsPanelProps {
  alerts: SmartAlert[];
  onAlertAction: (alert: SmartAlert) => void;
  onOpenNotifications?: () => void;
}

export function SmartAlertsPanel({
  alerts,
  onAlertAction,
  onOpenNotifications,
}: SmartAlertsPanelProps) {
  if (alerts.length === 0) return null;

  const getToneStyles = (tone: SmartAlert['tone']) => {
    switch (tone) {
      case 'terracotta':
        return {
          iconWrap: 'bg-[#E9CFC6] text-[#A6563E]',
          badge: 'text-[#A6563E]',
          border: 'border-l-[#C26D53]',
        };
      case 'sage':
        return {
          iconWrap: 'bg-[#D3E1D6] text-[#4C7055]',
          badge: 'text-[#4C7055]',
          border: 'border-l-[#84A98C]',
        };
      default:
        return {
          iconWrap: 'bg-[#D6DCE3] text-[#2B3A4A]',
          badge: 'text-[#2B3A4A]',
          border: 'border-l-[#2B3A4A]',
        };
    }
  };

  const renderIcon = (alert: SmartAlert) => {
    if (alert.category === 'positive') return <CheckCircle2 className="h-4 w-4" />;
    if (alert.category === 'goal') return <Target className="h-4 w-4" />;
    if (alert.category === 'confidence') return <Flame className="h-4 w-4" />;
    return <BellRing className="h-4 w-4" />;
  };

  return (
    <section aria-label="Smart Alerts" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#2B3A4A] text-[#F7F4EE]">
            <BellRing className="h-3.5 w-3.5 text-[#E8A58F]" />
          </span>
          <h2 className="text-xs font-bold tracking-wider text-[#2B3A4A] uppercase">
            Smart Alerts
          </h2>
          <span className="rounded-full bg-[#E3DCD0] px-2 py-0.5 text-[11px] font-semibold text-[#5A6772]">
            Live · Last 7 days
          </span>
        </div>
        {onOpenNotifications && (
          <button
            type="button"
            onClick={onOpenNotifications}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#C26D53] hover:text-[#A6563E]"
          >
            Notification log
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className={`grid gap-3.5 ${alerts.length >= 4 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'}`}>
        {alerts.map((alert) => {
          const styles = getToneStyles(alert.tone);
          return (
            <article
              key={alert.id}
              className={`neu-card-sm flex h-full flex-col justify-between border-l-4 p-4 ${styles.border}`}
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${styles.iconWrap}`}
                  >
                    {renderIcon(alert)}
                  </div>
                  <h3 className={`text-xs font-bold tracking-wide uppercase ${styles.badge}`}>
                    {alert.title}
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-snug font-semibold text-[#2B3A4A]">
                  {alert.message}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#665F54]">{alert.meta}</p>
              </div>

              {alert.actionLabel && alert.actionType && (
                <button
                  type="button"
                  onClick={() => onAlertAction(alert)}
                  className="mt-3 inline-flex w-fit cursor-pointer items-center gap-1 text-xs font-bold text-[#2B3A4A] underline-offset-4 transition hover:text-[#C26D53] hover:underline"
                >
                  {alert.actionLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
