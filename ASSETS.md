# 素材來源

地形、草、花、樹、石、水、雲、島、腳踏車、車手、貼圖雜訊與音效，全部由本專案的程式產生。

配樂 `public/music/` 的九首器樂由 OpenAI 的聲音生成（Codex 內建的 Sound，2026-12-26）產生，再調整音量、轉成 AAC。

| 類別 | 來源 | 授權 |
|---|---|---|
| 三維引擎 | three.js r188（npm） | MIT |
| 開發伺服器與打包 | vite 8（npm） | MIT |
| 截圖與測試 | playwright-core（npm，不進網頁版） | Apache-2.0 |
| 精華片編碼 | 系統的 ffmpeg（只在本機錄影時用，不隨附） | LGPL／GPL |
| 介面字型 | 芫荽、Noto Sans TC、Noto Serif TC 的 WOFF2 子集，詳見下方 | SIL OFL 1.1 |

技術參考（只取公開的做法與公式，程式自行撰寫）：Hillaire 2020 大氣散射 LUT、Uchimura 色調曲線、Karis 環境 BRDF 近似、實例化草葉與成叢的公開演講概念。
精華片 `out/demo.mp4`（第三階段《順風行》）、`out/demo_v2.mp4`（第二階段主線）與 `out/demo_v1.mp4`（第一階段）的畫面與聲音也全部由遊戲程式產生，沒有配樂或音效素材。第二階段新增的山、草徑、錨座、重力流、錨島與摔車動作同樣沒有用到外部素材。第三階段的貨物（麻布、木紋、玻璃、車鈴）、退回箱子上的圖畫、交割台、島上的小屋與人影、歪扭的單車、岩階、雨幕、綁帶與玻璃的聲音也是程式產生。

## 介面字型

三套字型的子集均以 [SIL Open Font License 1.1](https://openfontlicense.org/ofl-faq/) 散布。授權允許商用、網頁嵌入、修改與隨遊戲再散布，須保留版權聲明及授權，不得單獨販售字型。原文與 WOFF2 一起放在 `public/fonts/`。子集已更換內部名稱及 CSS 名稱，未使用保留名稱 Source。

| 用途與子集名稱 | 原字型、作者與官方來源 | 版本 | 授權原文 |
|---|---|---|---|
| 訂單、收據 · Ride Paper | [芫荽 Iansui](https://github.com/ButTaiwan/iansui/releases/tag/v1.020)，The Iansui Project Authors，設計 But Ko、Fontworks Inc. | 發行 v1.020，檔內標示 1.012 | [OFL 1.1](public/fonts/OFL-iansui.txt) |
| 字幕、選單與提示 · Ride UI | [Noto Sans TC](https://github.com/google/fonts/tree/main/ofl/notosanstc)，Adobe、Google Noto，西塚涼子、Paul D. Hunt 等 | 2.004-H2，可變字重 | [OFL 1.1](public/fonts/OFL-notosanstc.txt) |
| 片名、地名與章末 · Ride Title | [Noto Serif TC](https://github.com/google/fonts/tree/main/ofl/notoseriftc)，Adobe、Google Noto，西塚涼子、Frank Grießhammer、張文龍等 | 2.003-H1，取 400 字重 | [OFL 1.1](public/fonts/OFL-notoseriftc.txt) |

相片模式的 ◂、▸ 由同款黑體的 ◀、▶ 縮製。場景招牌和紙張仍採用遊戲自製筆畫。

### 重建與檢查

在專案根目錄執行。先用 `uv venv out/font/venv` 建獨立環境，再用 `uv pip install --python out/font/venv/bin/python fonttools==4.69.1 brotli==1.2.1`。已有隨附檔案時，執行 `node tools/fonts.mjs --check` 即可核對字集、數字寬度與大小，不用下載原字型。

重建時，將上表來源的原檔分別放到 `out/font/src/` 下的 `iansui/`、`notosanstc/`、`notoseriftc/`。取芫荽發行包中的 `Iansui-Regular.ttf`、Google Fonts 的 `NotoSansTC[wght].ttf` 與 `NotoSerifTC[wght].ttf`，各自存為 `font.ttf`，同一資料夾保留各自的 `OFL.txt`。執行 `node tools/fonts.mjs` 即產出子集及授權檔。
