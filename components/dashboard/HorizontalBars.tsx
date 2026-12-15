import type { HBarItem } from "@/types/dashboard";

interface HorizontalBarsProps {
  items: HBarItem[];
  formatValue: (value: number) => string;
  emptyMessage?: string;
}

export function HorizontalBars({
  items,
  formatValue,
  emptyMessage = "Sin datos en este período.",
}: HorizontalBarsProps) {
  if (!items.length) {
    return <div className="empty">{emptyMessage}</div>;
  }

  const max = Math.max(...items.map((item) => item.v), 1);

  return (
    <div className="list">
      {items.map((item) => {
        const width = Math.max(2, Math.round((item.v / max) * 100));
        return (
          <div key={item.l} className="hbar">
            <span>{item.l}</span>
            <div className="tr">
              <i style={{ width: `${width}%` }} />
            </div>
            <b>{formatValue(item.v)}</b>
          </div>
        );
      })}
    </div>
  );
}
