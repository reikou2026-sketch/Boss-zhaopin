import type { ScoredJob } from "../../domain/types";
import { toSafeBossJobUrl } from "../../domain/jobUrl";

export function JobTable({ items }: { items: ScoredJob[] }) {
  return (
    <table>
      <thead>
        <tr>
          <th>岗位</th>
          <th>公司</th>
          <th>薪资</th>
          <th>状态</th>
          <th>分数</th>
          <th>链接</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.job.id}>
            <td>{item.job.title}</td>
            <td>{item.job.company}</td>
            <td>{item.job.salary}</td>
            <td>{item.status}</td>
            <td>{item.score}</td>
            <td>
              {toSafeBossJobUrl(item.job.url) ? (
                <a href={toSafeBossJobUrl(item.job.url)} rel="noreferrer">
                  打开
                </a>
              ) : (
                <span>链接不可用</span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
