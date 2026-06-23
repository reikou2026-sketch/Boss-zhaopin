import type { ScoredJob } from "../../domain/types";

export function DetailPanel({ item }: { item: ScoredJob | null }) {
  if (!item) {
    return <aside className="detail-panel">选择一个岗位查看详情</aside>;
  }

  return (
    <aside className="detail-panel">
      <h2>{item.job.title}</h2>
      <p>{item.job.description}</p>
      <ul>
        {item.explanations.map((explanation) => (
          <li key={`${explanation.kind}-${explanation.term}`}>{explanation.message}</li>
        ))}
      </ul>
      <a href={item.job.url}>打开 Boss 招聘原页面</a>
    </aside>
  );
}
