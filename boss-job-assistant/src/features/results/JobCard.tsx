import type { ScoredJob } from "../../domain/types";

type Props = {
  item: ScoredJob;
  selected: boolean;
  onSelect: () => void;
};

export function JobCard({ item, selected, onSelect }: Props) {
  return (
    <button
      aria-pressed={selected}
      className={selected ? "job-card selected" : "job-card"}
      onClick={onSelect}
      type="button"
    >
      <strong>{item.job.title}</strong>
      <span>{item.job.salary}</span>
      <span>{item.job.company}</span>
      <span>{item.job.location}</span>
      <span>匹配分 {item.score}</span>
      <span>
        {item.strongMatches.map((tag) => (
          <span className="tag positive" key={tag}>
            {tag}
          </span>
        ))}
        {item.bonusMatches.map((tag) => (
          <span className="tag bonus" key={tag}>
            {tag}
          </span>
        ))}
        {item.riskMatches.map((tag) => (
          <span className="tag risk" key={tag}>
            {tag}
          </span>
        ))}
        {item.status === "pending" ? <span className="tag neutral">待确认</span> : null}
      </span>
    </button>
  );
}
