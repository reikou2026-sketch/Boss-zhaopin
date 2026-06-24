import { FormEvent, useState } from "react";
import type { SearchRules } from "../../domain/types";

type TaskDraft = {
  name: string;
  rules: SearchRules;
};

type Props = {
  onStart: (task: TaskDraft) => void;
};

function splitTerms(value: string): string[] {
  return value
    .split(/[,，]/)
    .map((term) => term.trim())
    .filter(Boolean);
}

function parseMinSalaryK(value: string): number | null {
  return parseNullableNumber(value);
}

function parseNullableNumber(value: string): number | null {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return null;
  }

  const parsedValue = Number(trimmedValue);
  return Number.isFinite(parsedValue) ? parsedValue : null;
}

export function TaskBuilder({ onStart }: Props) {
  const [name, setName] = useState("");
  const [keywords, setKeywords] = useState("");
  const [city, setCity] = useState("");
  const [minSalaryK, setMinSalaryK] = useState("");
  const [publishWithinDays, setPublishWithinDays] = useState("3");
  const [strongMatchTerms, setStrongMatchTerms] = useState("");
  const [exclusionTerms, setExclusionTerms] = useState("");
  const [bonusTerms, setBonusTerms] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onStart({
      name,
      rules: {
        keywords: splitTerms(keywords),
        city,
        minSalaryK: parseMinSalaryK(minSalaryK),
        publishWithinDays: parseNullableNumber(publishWithinDays),
        requiredTitleKeywords: splitTerms(keywords),
        strongMatchTerms: splitTerms(strongMatchTerms),
        exclusionTerms: splitTerms(exclusionTerms),
        bonusTerms: splitTerms(bonusTerms),
      },
    });
  }

  return (
    <form onSubmit={submit} className="task-builder">
      <label>
        任务名称
        <input value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <label>
        岗位关键词
        <input value={keywords} onChange={(event) => setKeywords(event.target.value)} />
      </label>
      <label>
        城市
        <input value={city} onChange={(event) => setCity(event.target.value)} />
      </label>
      <label>
        最低薪资 K
        <input
          type="number"
          inputMode="numeric"
          value={minSalaryK}
          onChange={(event) => setMinSalaryK(event.target.value)}
        />
      </label>
      <label>
        发布时间 N 天内
        <input
          type="number"
          inputMode="numeric"
          min="0"
          value={publishWithinDays}
          onChange={(event) => setPublishWithinDays(event.target.value)}
        />
      </label>
      <label>
        强匹配词
        <input
          value={strongMatchTerms}
          onChange={(event) => setStrongMatchTerms(event.target.value)}
        />
      </label>
      <label>
        排除词
        <input value={exclusionTerms} onChange={(event) => setExclusionTerms(event.target.value)} />
      </label>
      <label>
        加分词
        <input value={bonusTerms} onChange={(event) => setBonusTerms(event.target.value)} />
      </label>
      <button type="submit">开始搜索</button>
    </form>
  );
}
