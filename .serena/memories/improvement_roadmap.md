# 内部実装および機能改善候補 (2026-10-18)

詳細ドキュメント: `/docs/local/2026-10-18_improvement_roadmap.md`

## 1. 内部実装の改善候補（要動作テストのため保留中）
1. **毎秒の `AUTO_STATE_UPDATE` ブロードキャストと `watchTime` 更新の負荷削減**
   - `watchTimer` と `countdownTimer`（ともに1秒間隔）を単一の1秒Tickループに統合し、毎秒2回の全体ブロードキャストを削減する。
   - `settings`（カスタムCSS/JS含む）は毎秒送信せず変更時のみとし、`watchTime.ts` の `incrementWatchTime` / `removeWatchTime` を使用する。
2. **Content Script における Svelte 5 リアクティブ更新の活用（再マウント廃止）**
   - `src/content/content.ts` の `initNavTrigger()` で初回マウント直後に `GET_SETTINGS` コールバックで再度 `remountTriggerComponent()`（unmount → mount）している処理を廃止し、状態更新のみで反映する。
3. **Service Worker 休止（エフェメラル特性）への耐性強化と `userScripts` 再登録**
   - `watchTimeMap`、`autoState`、`userManuallyStopped` を `chrome.storage.session` に永続化・復元する。
   - `chrome.runtime.onInstalled` で拡張機能更新時に `syncCustomUserScript` を確実に再登録する。

（※ 4. Vitest の `experimental.fsModuleCache: true` によるテスト高速化は 2026-10-18 に実装・検証済み）

## 2. 機能・UX 面の改善候補
- **高**: ピン留め（優先視聴チャンネル）機能（特定配信者のオンライン時は優先遷移・固定視聴）
- **中**: 「次の巡回予定（Next Up）」表示（`AutoState.nextChannel` の活用）
- **中**: チャット入力中の一時停止（スマートポーズ）機能
- **低**: Firefox 環境向け `userScripts` optional_permissions リクエストボタンの追加
