# 素材來源

地形、草、花、樹、石、水、雲、島、腳踏車、車手與貼圖雜訊由本專案的程式產生。

## 冰川湖岸

`src/scenic/glacier.png` 是使用者提供並授權在本遊戲內使用的冰川風景照，保留原始 2532 × 1371 像素與比例。冰舌觀景台木框和終點紀念照共用此檔，騎到距終點 180 公尺內才讀取。沿途山脊、冰川、湖面和岩岸由程式產生。

## 音效與配樂

2026-12-27 用 **OpenAI Sound**（`sound.generate_audio`）生成 25 類音效，共 51 份候選。依現場收音的聽感挑選，經剪輯、濾波、調整動態與音量後，輸出到 `public/sfx/`。這些是生成的聲音，無法據此辨認台灣特定物種或採集地點。

| 用途 | 生成後剪用的聲音 |
|---|---|
| 輪胎與傳動 | 草地、碎土與石子、濕泥、城內硬地、踩踏鏈條、滑行棘輪、乾濕煞車與打滑 |
| 單車動作 | 避震、貨架、落地、草地及石地摔車、入水與小水花、手動車鈴 |
| 環境 | 白天、黃昏、夜間蟲鳴，近鳥與遠鳥各四句，風吹草、雨打草地與屋簷、溪水 |

`src/game/audio.js` 與 `city-audio.js` 仍合成迎面風、低頻島鳴、羊叫、驚飛與拍翅、換檔、起跳、身體撞地、過彎、綁帶和貨物碰撞、故事裡遠方的回鈴、倒數、信標和光路機關，以及城內井水、管風、溫室葉雨、機械、門鈴與章末另一台車。殘響和廊道反射由 Web Audio 計算。合成器也保留作為缺檔時的替代聲源。

配樂 `public/music/` 的九首器樂由 OpenAI 的聲音生成（Codex 內建的 Sound，2026-12-26）產生，再調整音量、轉成 AAC。

## 其他資源

| 類別 | 來源 | 授權 |
|---|---|---|
| 三維引擎 | three.js r188（npm） | MIT |
| 開發伺服器與打包 | vite 8（npm） | MIT |
| 截圖與測試 | playwright-core（npm，不進網頁版） | Apache-2.0 |
| 精華片編碼 | 系統的 ffmpeg（只在本機錄影時用，不隨附） | LGPL／GPL |
| 介面字型 | 芫荽、Noto Sans TC、Noto Serif TC 的 WOFF2 子集，詳見下方 | SIL OFL 1.1 |

技術參考（只取公開的做法與公式，程式自行撰寫）：Hillaire 2020 大氣散射 LUT、Uchimura 色調曲線、Karis 環境 BRDF 近似、實例化草葉與成叢的公開演講概念。
精華片 `out/demo.mp4`（第三階段《回聲驛》）、`out/demo_v2.mp4`（第二階段主線）與 `out/demo_v1.mp4`（第一階段）的畫面與聲音也全部由遊戲程式產生，沒有配樂或音效素材。第二階段新增的山、草徑、錨座、重力流、錨島與摔車動作同樣沒有用到外部素材。第三階段的貨物（麻布、木紋、玻璃、車鈴）、退回箱子上的圖畫、交割台、島上的小屋與人影、歪扭的單車、岩階、雨幕、綁帶與玻璃的聲音也是程式產生。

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

## 風景騎行音訊

`public/audio/scenic/` 的 17 個 MP3 由 OpenAI Sound 生成後剪輯、調整音量並為循環音軌製作交叉淡化。包含四條路線的環境聲、河岸水聲、風、兩種路面、鏈條、花鼓、鈴聲、變速、車架震動、擦滑、落地、濺水及無人聲配樂。僅供風景騎行模式載入，兩章劇情沿用原本音軌。

兩章對白與旁白由 OpenAI Sound 使用四個虛構聲音生成。主角 39 句、老闆 17 句、阿桂嬸 11 句、浮游城收貨員 5 句，每個角色的中英文共用一個聲音。依字幕時間剪輯，調整音高、共振峰與音量。共 144 個 MP3 存放於 public/dialogue/，檔名末尾的 zh、en 代表語言。執行 node tools/recordings.mjs 可檢查台詞對應、語言檔案及跳過對話的處理。
