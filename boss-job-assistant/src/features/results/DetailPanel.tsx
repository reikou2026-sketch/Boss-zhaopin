import type { ScoredJob } from "../../domain/types";
import { toSafeBossJobUrl } from "../../domain/jobUrl";

export function DetailPanel({ item }: { item: ScoredJob | null }) {
  if (!item) {
    return <aside className="detail-panel">选择一个岗位查看详情</aside>;
  }

  const safeUrl = toSafeBossJobUrl(item.job.url);

  return (
    <aside className="detail-panel">
      <h2>{item.job.title}</h2>
      <p>{item.job.description}</p>
      <ul>
        {item.explanations.map((explanation) => (
          <li key={`${explanation.kind}-${explanation.term}`}>{explanation.message}</li>
        ))}
      </ul>
      {safeUrl ? (
        <a href={safeUrl} rel="noreferrer">
          打开 Boss 招聘原页面
        </a>
      ) : (
        <span>原页面链接不可用</span>
      )}
    </aside>
  );
}
