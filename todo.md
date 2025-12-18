# Project TODO

## 削除ボタンのタップ問題修正
- [x] 削除ボタンのタップ領域をさらに拡大（50x50px、hitSlop: 20）
- [x] z-indexを調整してタップイベントを確実に届ける
- [x] ボタンの視覚的なフィードバックを追加（pressed状態でopacityとscale変化）
- [ ] モバイルブラウザでの動作確認

## Web対応の確認ダイアログ
- [x] Alert.alertがWebブラウザで動作しない問題を修正
- [x] Platform.OSで分岐してWeb用とネイティブ用を切り替え
- [x] Web版はwindow.confirmを使用
