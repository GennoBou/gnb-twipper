# サブスクライバー限定配信判定の設計方針

## 方針概要
- **主軸**: Twitch GraphQL API (`streamPlaybackAccessToken`) の `authorization` フィールド（`isForbidden`, `forbiddenReasonCode: 'UNAUTHORIZED_ENTITLEMENTS'`）を用いた API レベルの権限判定に完全に依存する。
- **DOM / タイトル判定**: 配信タイトル文字列による判定や複雑な DOM スクリプトは不確実性が高く誤判定のリスクがあるため使用しない。DOM 側の要素検出は必要最小限のフェールセーフおよび無料プレビュー終了検知として扱い、巡回視聴という拡張機能の基本機能を最優先とする。
- **リスト表示と巡回**:
  - サブスク限定配信は一覧表示（Popup / Navbar）には残し、`🔒 限定` アイコンバッジを付与。
  - `allowSubOnlyFreePreview` のデフォルトは `false` とし、`skipSubOnlyStreams: true` 時は巡回候補から事前に除外する。
  - `allowSubOnlyFreePreview: true` 時は初期巡回候補に含め、`DETECTED_SUB_ONLY_LOCK`（無料プレビュー終了・ロック画面検知）を受け取ったチャンネルは `lockedSubOnlyLogins` へ記録（`chrome.storage.session` 永続化）して即座にスキップし、その配信が終了するまで（または `SELECT_STREAMER` で手動選択されるまで）巡回候補から一時除外してピンポンを防止する。
