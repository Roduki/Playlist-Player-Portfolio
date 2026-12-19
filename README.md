# YouTubeプレイリストプレイヤー

YouTubeの曲を検索してプレイリストを作り、続けて再生できるWebアプリです。

![プレイリストの再生画面](images/player.jpg)

## できること

- 会員登録、ログイン
- 曲の検索と、プレイリストへの追加
- プレイリストの作成と削除、曲の削除
- 再生と一時停止、前の曲、次の曲、10秒送り、10秒戻し
- シャッフル、リピート、ミュート、音量の調整

## 制作情報

| 項目 | 内容 |
|---|---|
| 制作期間 | 2025年1月〜2月 |
| 制作人数 | 1人 |
| 言語 | JavaScript、HTML（EJS）、CSS |
| サーバー | Node.js、Express |
| データベース | MySQL |
| 外部のAPI | YouTube Data API（検索）、YouTube IFrame Player API（再生） |

## 工夫したところ

### 1. シャッフル中でも「前の曲」に戻れるようにした

**問題**：シャッフル中は、プレイリストの並び順を見ても、1つ前に流れた曲がわかりません。

**方法**：再生した曲を順番に配列へ残し、「今は履歴の何番目か」を番号で持つようにしました。「前の曲」ではその番号を1つ戻し、「次の曲」では、履歴の先に曲があればその曲へ進みます。

### 2. YouTubeの画面を使わずに、自分のボタンで操作できるようにした

YouTubeのプレイヤーが元から持っている操作ボタンは非表示にし、再生、10秒送り、音量などのボタンを自分で作りました。曲が終わったことをプレイヤーからの通知で受け取り、リピートとシャッフルの設定に合わせて、次に流す曲を決めています。

### 3. パスワードをそのまま保存しないようにした

会員登録のパスワードは、安全性を考慮しbcryptで元に戻せない形（ハッシュ）に変えてからデータベースに保存しています。

## ファイルの構成

| 場所 | 内容 |
|---|---|
| `server.js` | サーバーの処理（ログイン、プレイリストの保存など） |
| `views` | 画面（EJS） |
| `public/js/script_index.js` | 曲の検索 |
| `public/js/script_movie.js` | 再生の操作 |

## 動かし方

Node.js 20.12以上と、MySQLが必要です。

1. `npm install` を実行する
2. MySQLに `youtube_music` というデータベースを作り、次のテーブルを作る

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  playlist JSON
);
```

3. `.env.example` を `.env` という名前でコピーし、データベースのパスワードやYouTubeのAPIキーを入れる
4. `node server.js` を実行し、http://localhost:3000 を開く

## 使用した素材

- アイコン：[Material Symbols](https://fonts.google.com/icons)（Google）
- 画面の画像に写っている動画：Eve のミュージックビデオ（[使用ガイドライン](https://eveofficial.com/news/20170901131854238.html)）
