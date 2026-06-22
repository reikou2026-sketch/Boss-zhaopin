# Boss 招聘 Assistant Design

## Goal

Build a cross-platform desktop app that helps users collect Boss 招聘 job listings locally, apply per-search filtering rules, rank promising roles, and review results efficiently before manually deciding whether to contact or apply.

The app is intended for the owner and friends who do not use Codex. It should be packaged as normal Windows and macOS installers, require no command-line usage for end users, and keep all account-sensitive activity under user control.

## Target Users

- Primary user: wants to find fresher Boss 招聘 roles more efficiently than manual search, especially roles with clear rest-day signals such as "双休" or "周末双休".
- Shared users: friends who may use Windows or Mac and should be able to run the app without Codex or developer tools.

## Core Workflow

1. The user opens the desktop app and creates a new search task.
2. The user configures rules for that task, including keywords, city, salary range, publish time, required terms, exclusion terms, and bonus terms.
3. The app opens Boss 招聘 in a local browser context.
4. The user logs in with their own Boss 招聘 account when needed.
5. The app collects visible job cards, paginates through result pages, and opens detail pages when extra description text is needed.
6. The app cleans and normalizes job text, including punctuation, whitespace, line breaks, and emoji-adjacent terms.
7. The app filters, scores, and stores results in a local database.
8. The user reviews results in card view or table view.
9. The user clicks a job to open the original Boss 招聘 page and manually decides whether to contact or apply.

## Search Rule Model

Rules are configured per search task because each job hunt may have different requirements.

The app may support reusable templates, but templates are only starting points. Every new task can override any rule before collection starts.

### Hard Filters

Hard filters remove jobs that clearly do not match the task. Examples:

- Wrong city or district.
- Salary below the configured minimum.
- Publish time older than the configured window.
- Job title missing required target keywords.
- Job description or company metadata contains exclusion terms such as "大小周", "单休", "外包", "派遣", or other user-defined blockers.

### Strong Matches

Strong matches identify conditions the user cares about most, such as:

- "双休"
- "周末双休"
- "五天制"
- "周末休息"

The text normalizer should match these even when surrounded by punctuation, spaces, line breaks, or emoji, such as "周末双休✅", "双休！！", or "五天制🌈".

### Bonus Ranking

Bonus terms increase ranking but do not determine inclusion by themselves. Examples:

- "朝九晚六"
- "不加班"
- "弹性"
- "近地铁"
- "团队稳定"
- "五险一金"
- "13薪"

Each bonus match should be shown to the user as an explanation so ranking stays inspectable.

### Pending Confirmation

Jobs that do not explicitly mention rest days, but also do not mention negative terms, should enter a "待确认" state instead of being removed. This avoids hiding potentially good roles when the listing is incomplete.

## Result Experience

The result screen should support both card view and table view.

### Task Summary

The top area shows the active task summary:

- Search keywords.
- City or region.
- Collection count.
- Kept count.
- Excluded count.
- Pending confirmation count.

### Card View

Card view is the default review mode. It helps the user quickly judge promising listings.

Each card should show:

- Job title.
- Salary.
- Company.
- Location.
- Experience and education requirements.
- Publish or update time.
- Match score.
- Positive match tags.
- Risk tags.
- Confirmation state.

Tag colors:

- Positive tags: strong or bonus matches such as "双休", "近地铁", or "不加班".
- Risk tags: negative signals such as "疑似大小周", "外包", or "销售倾向".
- Neutral tags: unknown signals such as "未写休息制，待确认".

### Detail Panel

Selecting a card opens a detail panel with:

- Full or summarized job description.
- Matched terms.
- Excluded or risky terms.
- Reason for inclusion, exclusion, or pending status.
- Link to the original Boss 招聘 job page.
- Local notes.

### Table View

Table view supports batch comparison, export, and later review.

It should include:

- Job link.
- Job ID when available.
- Job title.
- Salary.
- Company.
- Location.
- Company size.
- Industry.
- HR activity signal when visible.
- Collection time.
- Filter status.
- Match terms.
- Exclusion or risk terms.
- Notes.

The table should export to CSV and ideally Excel.

### Review Status

Each listing can have a local status:

- 未看
- 已看
- 已收藏
- 已投递
- 已忽略

These states are stored locally and do not modify the Boss 招聘 account.

## Packaging And Sharing

The app should be built as a Tauri desktop application.

Reasons:

- Supports Windows and macOS packaging.
- Produces smaller installers than Electron in many cases.
- Allows a polished desktop experience for non-technical friends.
- Keeps data and search history on the user's computer.

Expected deliverables:

- Windows installer, such as `.exe` or `.msi`.
- macOS installer, such as `.dmg`.
- Clear first-run flow inside the app, not command-line setup.

## Data Storage

Use a local SQLite database for:

- Search tasks.
- Rule configurations.
- Rule templates.
- Collected jobs.
- Normalized text.
- Match explanations.
- Local review statuses.
- Notes.

The app should be usable offline for reviewing previously collected jobs.

## Safety Boundaries

The app should explicitly avoid risky automation:

- Do not store Boss 招聘 account passwords.
- Do not bypass captchas or anti-abuse checks.
- Do not automatically send messages.
- Do not automatically apply to jobs.
- Do not mass-contact recruiters.

The app only collects job information visible to the logged-in user, filters and ranks it locally, exports user-owned review data, and opens original job pages for manual action.

## Collection Strategy

Primary strategy:

- Use an in-app browser context to load Boss 招聘.
- Let the user log in directly.
- Read visible job cards and details from the page.
- Paginate through search results under user-configured limits.

Fallback strategy:

- If page restrictions or layout changes break full collection, support a semi-automatic mode where the user opens or navigates pages and the app reads the current visible page content.

This keeps the app useful even if the site changes.

## Components

### Desktop Shell

Owns the Tauri window, native packaging, file export, and local app lifecycle.

### Task Builder

Lets the user create a per-search rule configuration, optionally starting from a saved template.

### Browser Collector

Loads Boss 招聘 pages, coordinates login state, collects cards and details, and reports collection progress.

### Text Normalizer

Normalizes punctuation, spaces, line breaks, emoji-adjacent text, and common wording variants before matching rules.

### Rule Engine

Applies hard filters, strong matches, pending-confirmation logic, bonus scoring, and explanation generation.

### Local Store

Persists tasks, rules, collected jobs, scoring output, statuses, and notes in SQLite.

### Result Review UI

Provides card view, table view, detail panel, status management, and export.

## Error Handling

- If login is required, pause collection and ask the user to log in.
- If captcha or verification appears, pause collection and let the user complete it manually.
- If a page fails to load, retry a limited number of times and show the failed URL.
- If a listing cannot be parsed, keep the raw visible text when possible and mark it as "解析待确认".
- If export fails, show the file path and error message.
- If the Boss 招聘 page layout changes, guide the user into semi-automatic collection mode.

## Testing Strategy

Tests should focus on the behavior most likely to cause wrong search results:

- Text normalization recognizes rest-day terms despite emoji, punctuation, spaces, and line breaks.
- Exclusion terms override bonus terms.
- Missing rest-day text becomes "待确认" instead of being incorrectly removed.
- Scoring explanations match the actual rules that fired.
- Local statuses do not affect remote Boss 招聘 account state.
- Export contains the same filtered records visible in the UI.

## Implementation Defaults

- Frontend: React, TypeScript, and Vite inside Tauri.
- Local storage: SQLite.
- First technical milestone: validate the Boss 招聘 collection path in a small spike before building the full UI.
- Packaging: generate Windows and macOS installers first; signing and notarization can be added after the first working shareable build.

## Approved Scope

The approved first version includes:

- Cross-platform desktop app direction.
- Per-task search rules.
- Optional reusable rule templates.
- Local collection after user login.
- Local filtering and scoring.
- Card and table result views.
- Local review statuses.
- CSV or Excel export.
- Manual final contact or application on Boss 招聘.

Out of scope for the first version:

- Automatic application submission.
- Automatic recruiter messaging.
- Captcha bypass.
- Cloud sync.
- Multi-user collaboration accounts.
