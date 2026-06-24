# Boss 招聘 Assistant

Boss 招聘 Assistant 是一个本地优先的桌面小工具，用来帮助你整理 Boss 招聘岗位、按本次搜索规则筛选和打分，并导出结果。它只做信息辅助，不替你做投递或沟通决策。

## Safety boundaries

- 不保存 Boss 招聘账号密码。
- 实验性采集器会把本地浏览器登录态保存在 `.local/boss-playwright-profile/`，便于你下次继续手动采集；不要把 `.local/` 目录分享给别人。
- 不绕过登录、验证、验证码或平台限制。
- 不自动联系招聘方。
- 不自动投递简历。
- 岗位打开、沟通和投递都保持人工确认。

## Development commands

- `npm run test:run`
- `npm run typecheck`
- `npm run tauri dev`
- `npm run tauri build`

## Build artifacts

运行 `npm run tauri build` 后，桌面产物会生成在 `src-tauri/target/release/bundle/` 下。

- macOS app: `src-tauri/target/release/bundle/macos/Boss 招聘 Assistant.app`
- macOS DMG: `src-tauri/target/release/bundle/dmg/Boss 招聘 Assistant_0.1.0_aarch64.dmg`

## Current limitations

- 当前 UI 使用示例岗位数据串起完整筛选、评分、查看和导出流程。
- Boss 招聘采集器仍是实验性 spike，需要用户手动登录、手动完成验证，并按提示继续。
- 筛选规则按单次搜索填写，尚未做跨任务模板库或云同步。
- 已验证 macOS Apple Silicon 打包；Windows 和 Intel macOS 产物需要在对应平台另行构建验证。
