import { useEffect, useState } from "react";
import type { ScoredJob } from "../../domain/types";
import { DetailPanel } from "./DetailPanel";
import { JobCard } from "./JobCard";
import { JobTable } from "./JobTable";

export function ResultDashboard({ items }: { items: ScoredJob[] }) {
  const [selectedId, setSelectedId] = useState(items[0]?.job.id ?? null);
  const [view, setView] = useState<"cards" | "table">("cards");
  const selected = items.find((item) => item.job.id === selectedId) ?? null;

  useEffect(() => {
    if (items.length > 0 && !items.some((item) => item.job.id === selectedId)) {
      setSelectedId(items[0].job.id);
    }
  }, [items, selectedId]);

  return (
    <section className="results">
      <header>
        <span>采集 {items.length}</span>
        <span>保留 {items.filter((item) => item.status === "kept").length}</span>
        <span>待确认 {items.filter((item) => item.status === "pending").length}</span>
        <button onClick={() => setView("cards")} type="button">
          卡片
        </button>
        <button onClick={() => setView("table")} type="button">
          表格
        </button>
      </header>
      {view === "cards" ? (
        <main>
          <div className="card-list">
            {items.map((item) => (
              <JobCard
                key={item.job.id}
                item={item}
                selected={item.job.id === selectedId}
                onSelect={() => setSelectedId(item.job.id)}
              />
            ))}
          </div>
          <DetailPanel item={selected} />
        </main>
      ) : (
        <JobTable items={items} />
      )}
    </section>
  );
}
