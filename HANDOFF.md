## v2.2.7 — Gemini Helium (2026-12-27)

# AI Comic Translation Tool v2.2.7

## Clean install repair v2.0.5 — 2026-11-15 (candidate)

- GitHub Actions v2.0.4/main source validation failed npm ci on esutils2.0.4 E404; the later green gh-pages job only deployed static files. Local/remote main11ec7c7 retained the faulty lock.
- Earlier broad application-version replacement also corrupted which metadata and lightningcss's detect-libc requirement. Restored registry-confirmed esutils2.0.3/which2.0.2 and original detect-libc^2.0.3 without changing application logic/provider settings. New tarball/version regression failed before repair and passes after it.
- Fresh-cache normal npm ci reproduced E404 before repair, then installed189 packages/audited190 in23s with0 vulnerabilities after repair. Full37 tests, warnings0 lint, production build/security/third-party notice checks passed. Translation/image/API behavior is unchanged; no new paid AI request was needed to verify this install failure.
- README/current version2.0.5, bilingual release notes and manuals5+4pages synchronized; all9 pages visually inspected, cover/version/footer updated and layout/bounds passed. Public PDFs match generated files. Formal release and source main/tag CI verification remain pending; root owns note/SNS and final backup. Private evidence: /home/furu/Codex/work/manga-step2-scroll-20261115/comic-ci/.

## Disabled emergency stop v2.0.4 — 2026-11-14

- Root observed idle disabled=true still dark red. Final emergency-specific rule overrode generic disabled opacity with background#743132/opacity1. Only disabled stop fill/border now gray#525252/#a3a3a3; active red and all API/action behavior unchanged. API requests/results/cancel logic unaffected; root owns live visual acceptance and publication. Existing2.0.3 tags/notes remain immutable.

## Emergency AI stop candidate v2.0.3 — 2026-11-14 (local checks passed; real API root-owned)

- Added always-visible red `#ai-emergency-stop`, disabled idle/stopped and enabled for active thinking/request/body reception. Preserves inputs and accepted results. A new explicit action resets the cancelled signal.
- Provider requests capture their action signal before asynchronous preprocessing. Header/body waits settle on cancellation; CANCELLED is terminal across fallback/diagnosis/backup handling. UI action identity prevents old results, status callbacks and finally from changing a new action. Comic includes single-row translation and conflict retranslations.
- Actual baseline UI action accepted a delayed response after stop; current action rejects it: private `ui-abort-baseline-regression.json`. Mock-provider cancellation covers text/image paths; this is not live API evidence.
- Full prebuild tests: 35/35 pass,0fail. Production build/security pass; strict lint and third-party notices pass. New PDF version/manual stop page rendered; all pages visually checked and bounds pass. Existing README image banners and targets unchanged.
- Root owns normal-UI/API interruption, idle/active/stopped display, restart, publication and final integration. No API calls, commit, push, deploy, note/SNS or backup performed by this worker. Do not describe this candidate as real-API accepted yet.
- Evidence `/home/furu/Codex/work/story-abort-20261114/`; stop contract and source refs in character-comic-cancellation-inventory.json. Other agents are working; preserve their changes.

## Local candidate checkpoint v2.0.2 — 2026-11-14

- Existing-app update: operation/API PDFs, visible separate-tab manual links, bilingual README and release notes are prepared. Local candidate only; no push, tag, release, deployment or backup.
- The private task ledger /home/furu/Codex/work/story-manga-contract-20261114 owns acceptance and saved test/build evidence. Shared preflight will be recorded after this local commit; a clean candidate is not deployment authorization. Historical sections below retain their original timestamps.

## GPT Image 2.0 route retirement candidate v2.0.1 — 2026-11-11

- Authorized existing-app fix, official deployment and existing note/X/Facebook updates. Full backup is deferred until every app update and announcement is complete.
- Removed active 2.0 routes while preserving the accepted 2.6 normal request/output behavior. Provider-error regression failed before correction and passes after correction. All 28 tests, strict lint and production build pass. Normal-UI extraction completed with GPT-6.1 Sol, followed by GPT Image 2.6 Sunburst/xhigh editing at 1024x1536. The rendered English page preserves the five story scenes and horizontal flip, with the title, four dialogue lines and two sound effects present. Original and translated PNGs are preserved for the authorized two-image social posts. Official delivery remains pending.
- The existing private task record owns cross-app progress; no credentials are stored in this file.

## Gemini December migration candidate v1.9.9 — 2026-11-03

- Current task: update Gemini fallback candidates and displays, verify real API behavior, and deploy through the established release transaction. No new backup or social publication.
- Root PLAN points to the private task ledger. Full 27 tests, lint, production build, third-party notices and shared security check (production/development audit 0) pass.
- Normal Gemini extraction read all four Japanese speech bubbles in a new manga input exactly and produced complete English translations. Normal Nano Banana 2.1 image generation completed; the full 875x1216 output preserves four panels, the expected horizontal flip, speakers and all four English lines. Official delivery remains pending.
- Updated release dependencies, ESLint and its patched minimatch dependency. Existing OpenAI timeout/content-filter errors retain their causes under the updated lint checks. License and third-party notice content are preserved.
- Preserve existing feature contracts and dedicated image-generation routes.

# COMPLETE — v1.9.8 release and full backup (2026-10-30)

Authorized: official publication/deploy, then full backup and independent verification. Canonical checkout comic_translation, origin FURUYAN1234/comic-translation. Initial main bb6b842; clean. Prepared commits absent locally; prepared paths absent in local Ubuntu and branch absent remotely, so reconstruct equivalent minimal fix. Keep existing LICENSE and public/LICENSE.txt byte-for-byte. Evidence: output/license-notices-20261030. Reconstructed build-boundary generator/verifier, source notices, 13 focused license checks, source CI and v1.9.8 bilingual docs. All 26 tests passed; strict lint, build, postbuild license/security checks and npm audit (0 vulnerabilities) passed. Initial regression failed on the missing distribution notice. FURU licenses retain their initial SHA256. Official release session21735 exited0: all9stages verified for 6bc0b15ca2168972f663154895c3e5aad41bd514; gh-pages348f21f39627a2029f9a88b713bdf9171de21c55; receipt backups/release_receipts/comic_translation-v1.9.8-2026-10-30_211701.json. CI41054255015 and tag CI41054270506 succeeded. Published notices112525bytes SHA256dd3a7ab0de9c8dd2a1a7c1b8696e1c8b57a4c9c0c08ddd363ad2a2df5a376998; published LICENSE matches original; sourceZIP-derived C copy notice matches. In-app public tab1 confirmed title/UI1.9.8. Official backup3396 exited0; new archive antigravity_full_backup_2026-10-30_212434.zip417326008bytes, C/G SHA25623E348AEAAACD3224387A5E87670F5165E7A406D7AABBE1CA501824985DD7242. Both internal and separately invoked independent verifier passed FULL_BACKUP_VERIFIED apps=8; target1.9.8 and source6bc0b15 match manifest,17child repos plus root recovery metadata and6dirty snapshots preserved. Existing14local+12Drive ZIPs retain size/mtime; mirror task resumed Running. Actual restoration was not tested. Detailed final receipt: output/license-notices-20261030/DEPLOY-BACKUP-RESULT.md. Preserve all existing root modifications and jobs. User explicitly approved preserving every existing ZIP plus the formal runner's mirror pause/resume. Added optional PreserveExistingBackups to official backup script; focused actual-retention regression fails before and passes after for preserve and normal behavior; managed-mirror tests pass. Completed the formal entrypoint with -NoGui -PreserveExistingBackups and separate verification of the actual new manifest. Note/SNS and paid AI calls are outside scope.

# HANDOFF (Comic Translation → Codex)

## GPT-6.1 Sol candidate v1.9.2 — 2026-10-01

Live evidence: supplied Japanese four-panel image was analyzed and translated to English with selected/tried/adopted GPT-6.1 Sol, 13 extracted text items, no fallback. Ignored `output_sol61/api-readback.txt` and screenshot preserve the normal API result. Image regeneration was not run for this model-selector change. Helper text is 10px and final production build passes. Root PLAN owns remaining authorized release/social/backup stages.

OpenAI text/Vision: all 11 model options, Astra highest, 6.1 Sol default, selected-and-lower fallback only; unknown IDs rejected. Selected/tried/adopted shown. Incomplete/refused/empty completion guard and terminal output-budget/authentication/quota/policy gate added. Image paths unchanged. Local checks pass: node syntax, 15/15 focused regression checks across both apps, both production builds, Comic Translation strict lint. Real API, official release, SNS and backup remain unverified; root owns those stages. No external effects by worker.

## Snapshot Date
2026-05-25T18:35:00+09:00

## Current Status
Codex update 2026-06-19: v1.9.0 fallback-chain alignment completed locally. Gemini image generation is updated to `gemini-3.1-flash-image` only; legacy `gemini-3.1-flash-image-preview` and `gemini-2.5-flash-image` image-generation options were removed. OpenAI image editing now uses `gpt-image-2` with PNG/high/600s behavior and returns MIME metadata to the UI. Verification passed before release: syntax checks, `npx eslint src --no-cache --max-warnings=0`, `npm run build`, and in-app browser on port 5177 with the provided manga image generated an English translated image via `gemini-3.1-flash-image` with a visible result image and enabled download button.

- ✅ **v1.6.12** — 安定稼働中（ビルド・ローカル検証完了）
- ブランチ: `main`
- 未コミット変更: あり（修正済みファイルをステージング/コミット待ち）
- 直近コミット:
  - `cd3f817` v1.6.10: Hotfix Gemini image model 404 error

## Architecture & Key Files
| 用途 | ファイル |
|------|----------|
| メインUI | `src/App.jsx` |
| Gemini APIクライアント | `src/lib/gemini.js` |
| ビルド設定 | `vite.config.js` (base: `'/comic-translation/'` — **変更厳禁**) |

## Rule Enforcement (重要)
- 作業開始前に **必ず** `docs/project_standards.md` と `docs/deploy.md` を読むこと。
- ⚠️ **`vite.config.js` の `base` は `/comic-translation/`（絶対パス形式）が必須**。他アプリ（`./'`）と異なるので注意。変更すると画面が真っ白になる。
- デプロイ先: GitHub Pages のみ（HF Spaces は対象外）

## Done (今回および前回作業)
- **v1.6.12: Gemini画像生成モデルのプロンプト英語再設定（文字化け修正）**
  - **プロンプト英語再設定**: プロンプトが日本語の際に、モデルが吹き出し内にぐちゃぐちゃな日本語・漢字をレンダリングしてしまっていた深刻なバグを解消するため、Gemini画像生成モデルに送信するプロンプト全体（`basePrompt`, `buildStyleInstructions`）を完全に「英語」へ再翻訳。これにより、アルファベット表記が正常に描画されるように修正。
  - **タイムアウト・フリーズ対策の維持**: 前回の修正で実装したCanvas左右反転の `onerror`/`reject` 処理、および `diagnoseConnection` の10秒タイムアウト処理はそのまま維持。
  - **バージョン同期**: バージョン表記を `1.6.12` に同期更新（`package.json`, `App.jsx`, `index.html`, `README.md`）。
- **v1.6.11: Gemini画像生成プロンプト日本語復元および無限フリーズバグ修正（※文字化けが発生したためv1.6.12で英語プロンプトに再修正）**
  - 画像の左右反転処理にエラー検知（reject）を追加し、接続診断ツールには10秒のタイムアウトを設定することで、エラー発生時の無限フリーズバグを修正。
- **v1.6.10: Gemini 画像生成モデル 404 エラーホットフィックス**
  - 画像生成時に API 404 エラーを引き起こしていた廃止済みの `gemini-2.5-flash-preview-image` を削除。
  - 正式な `gemini-2.5-flash-image`（推奨）を最優先（デフォルト選択）に設定し、`gemini-3-pro-image-preview`（Premium）を新規選択肢に追加。
- **v1.6.9: Gemini APIモデル非推奨化対応（OCR・翻訳処理のクラッシュ対策）**
  - OCRおよび翻訳モデルのリストから廃止された `gemini-2.0-flash` を削除し、`gemini-3.5-flash` / `gemini-flash-latest` を最優先に指定。

## Remaining Tasks
- 特になし（デプロイ指示等があれば実行可能）

## Verification State
- ローカルビルド（`npm run build`）完了、動作検証済み。

## Risks
なし
