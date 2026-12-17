# Google Flow CLI 0.3.6 · 功能與限制

本工具適用於 CLI、Agent 和本機 HTTP。42 款工具各有獨立的參數設定。能讀取工具清單不代表你的 Flow 帳戶已開通每款工具。Google 的介面、帳戶資格、每日用量和報價均可能改變。

## 首張圖片

0.3.6 新增 `first-image`。本機 Agent 可在使用者授權後，讓本人登入專用瀏覽器、建立新專案及製作一張 0 點圖片。這個功能需要桌面瀏覽器權限，未開放給遠端 HTTP 或 MCP 自動登入。

## 平台驗證範圍

0.3.5 在 macOS 隔離使用者目錄、Linux 容器和 Windows 相容環境（Wine）驗證安裝與推薦。Windows 使用現有的 Windows 版 Node.js，尚未在原生 Windows 桌面驗收。這輪未登入 Google 或重新提交雲端生成。

推薦依中英文關鍵字比對四個內建案例。CLI 使用 `examples search`、`examples recommend`，MCP 使用 `search_examples`、`recommend_workflow`。Agent 可再調整步驟。工具列表與工作流程是兩種不同的清單。

## 410 個欄位如何計算

我們用 0.3.5 的 CLI 逐款讀取 42 款工具的參數表，把每張表的欄位數加起來，共有 **410 個欄位**。同名欄位合併後有 **238 個參數名稱**。例如兩款工具都接受 `image`，這裡計為兩個欄位、一個名稱。它們的用途和限制以每款工具的設定為準。

在 **17 種輸入類型** 中，有 113 個欄位提供固定選項。每欄只計一次，不會把每個選項另算一項。工具的必填項、預設值、互斥條件可能不同，單次操作通常只要設定幾項。

| 輸入類型 | 欄位數 | 用法 |
| --- | ---: | --- |
| 圖庫素材 (`media`) | 41 | 圖片或影片，可來自上一步 |
| 本機檔案 (`file`) | 6 | 電腦上的檔案路徑 |
| 文字或選項 (`text`) | 141 | 例如提示詞、字型或畫幅 |
| 多行文字 (`lines`) | 1 | 1 至 20 個鏡頭的描述 |
| 提示詞分支 (`branches`) | 1 | 1 至 20 組，每組 1 至 8 步 |
| 色碼 (`color`) | 19 | 例如 #1A73E8 |
| 座標 (`point`) | 5 | 畫面中心寫成 [0.5, 0.5] |
| 矩形選框 (`rectangle`) | 3 | 左上角與右下角的座標 |
| 筆劃或拖曳 (`stroke`) | 17 | 一串座標，最多 4,096 點 |
| 比例 (`fraction`) | 110 | 0 至 1，代表滑桿的相對位置 |
| 像素尺寸 (`pixels`) | 2 | 4 至 512 像素 |
| 標籤位移 (`offset`) | 2 | 以 5 像素為一步，範圍 ±2,045 |
| 旋鈕調節 (`dial`) | 10 | 垂直拖動 ±145 像素，正值增加 |
| 秒數 (`seconds`) | 10 | 0.1 至 120 秒 |
| 整數數值 (`count`) | 3 | 1 至 300，例如印刷份數 |
| 每場鏡頭數 (`shotCount`) | 1 | 1 至 20 個鏡頭 |
| 開關 (`flag`) | 38 | 開啟或關閉功能 |

## 工具與參數

先用 `google-flow-cli recipes list` 讀取清單，再用 `google-flow-cli recipes schema --tool "Sticker Maker" --json` 查看詳細欄位。`/` 表示擇一。座標及比例以 0 至 1 表示。`current` 會使用編輯器現有的內容，請先核對專案和素材。畫布輸出的解像度與 Flow 原始媒體可能不同。各項參數以安裝版本的 schema 為準。

| 編號 | 工具 | 欄位數 | 必填或擇一 | 參數 |
| --- | --- | ---: | --- | --- |
| 1 | 3D Face Swap · 立體換臉 | 5 | portrait | portrait · opacity · direction · softness · blend |
| 2 | 3D Model Visualizer · 3D 模型展示 | 4 | model | model · prompt · orbit · backdrop |
| 3 | Blob Tracking · 畫面追蹤 | 16 | video / webcam | video · threshold · geometry · prefix · engine · cornerRadius · lineWidth · labelSize · recordSeconds · processingRate · webcam · ink · labelInk · font · horizontal · vertical |
| 4 | Blueprint Editor · 平面圖編輯 | 9 | 可用預設 | room · firstObject · secondObject · firstMove · secondMove · perspective · gallery · notes · render |
| 5 | Character X-Ray · 角色剖析 | 2 | portrait / prompt | portrait · prompt |
| 6 | Collage · 拼貼 | 12 | sticker | sticker · aspect · paper · move · paperInk · secondSticker · secondMove · stamp · stampMove · flipH · flipV · opacity |
| 7 | Converge · 草圖演繹 | 3 | photo | photo · prompt · engine |
| 8 | Datamosh · 影片錯格 | 4 | video | video · effect · audio · intensity |
| 9 | DepthWarp 4D · 影片景深 | 11 | video / current | video · density · orbit · recordSeconds · brightness · saturation · voxelDensity · depth · temporalRate · current · zoom |
| 10 | Form Fill · 字形填充 | 10 | 可用預設 | render · text · ink · paper · shape · layout · aspect · width · height · material |
| 11 | Frame Deconstructor · 逐格拆解 | 12 | video | video · motion · view · recordSeconds · speed · depth · shear · scale · density · shadow · background · direction |
| 12 | Grid Architect · 分鏡構圖 | 15 | prompt | prompt · engine · aspect · aesthetic · shot1 · angle1 · frame2 · shot2 · angle2 · frame3 · shot3 · angle3 · frame4 · shot4 · angle4 |
| 13 | Image Brush · 圖像筆刷 | 11 | 可用預設 | clear · brush · size · spacing · scatter · detailSize · stroke · detail · paper · aspect · stamp |
| 14 | Image Editor · 圖片編輯 | 32 | image | image · title · titleWidth · color · align · lineHeight · tracking · opacity · stage · imageOpacity · brightness · contrast · saturation · blur · flipH · flipV · preset · engine · removal · crop · selection · repaint · refine · expand · cutout · imageCenter · typeCenter · font · weight · hideTitle · isolate · paperInk |
| 15 | Image Extract · 圖層拆解 | 5 | image | image · layers · view · depth · paper |
| 16 | Mask Magic · 局部改圖 | 7 | image / current | image · prompt · brush · selection · engine · current · smart |
| 17 | Mockup · 商品樣機 | 4 | image | image · object · mode · custom |
| 18 | Parallax Poster · 視差海報 | 14 | backdrop · foreground | backdrop · foreground · starter · isolate · spacing · orbit · motion · resolution · fps · length · scenery · subject · accent · card |
| 19 | pixelBento · 雙色印刷 | 5 | image | image · palette · strength · shadow · highlight |
| 20 | Pose Text · 動作跟字 | 12 | video / current | video · text · joint · style · ink · line · dot · recordSeconds · current · fontSize · offsetX · offsetY |
| 21 | Poster Designer · 海報設計 | 20 | image | text · ink · image · typeCenter · anchor · align · size · tracking · lineHeight · rotation · opacity · font · weight · blend · animation · unit · timing · startAt · duration · movie |
| 22 | Prompt Tree · 提示詞分支 | 4 | prompt | prompt · aspect · detail · branches |
| 23 | Ribbit · 節拍視效 | 11 | audio | audio · top · right · bottom · left · block · glitch · segments · speed · video · recordSeconds |
| 24 | Scene Explorer · 場景探索 | 2 | 可用預設 | prompt · shot |
| 25 | Scout360 · 全景取景 | 4 | panorama / prompt | panorama · pan · prompt · reference |
| 26 | Shader Effects · 影像調色 | 13 | image | image · effect · level · bloom · exposure · contrast · saturation · shadows · highlights · temperature · tint · vignette · replace |
| 27 | Shot Explorer · 鏡位變換 | 3 | image | image · view · mode |
| 28 | Simple Sketch · 手繪草圖 | 14 | 可用預設 | prompt · outline · accent · tip · mode · instructions · outlineInk · accentInk · shapeInk · rectangle · circle · caption · captionPoint · background |
| 29 | Sticker Maker · 貼紙製作 | 17 | 可用預設 | prompt · style · material · photo · selection · cutoutOnly · change · border · view · peel · borderWidth · smoothing · edge · format · paperSize · copies · edgeMM |
| 30 | Story Sketch · 故事草圖 | 5 | 可用預設 | style · opening · middle · ending · shots |
| 31 | Storyboard Studio · 分鏡工作室 | 11 | prompt / current / brief | prompt · style · boardWait · current · autofill · concepts · brief · renderScenes · scene · framesPerScene · shots |
| 32 | Stringout Creator · 影片串接 | 15 | video / current | video · title · scale · duration · titleSeconds · titleScale · ink · nextClip · current · stage · aspect · font · weight · position · fullLength |
| 33 | Style Writer · 風格分析 | 2 | image | image · notes |
| 34 | SVG Editor · 向量編輯 | 10 | 可用預設 | prompt · image · headline · ink · size · align · rotation · opacity · scale · current |
| 35 | Transition Machine · 影片過場 | 6 | video · video2 | video · video2 · prompt · duration · render · replace |
| 36 | Type Overlays · 動態字幕 | 16 | video | video · text · ink · anchor · align · size · lineHeight · tracking · mediaOpacity · font · stage · animation · unit · timing · entrance · exit |
| 37 | Video Granulator · 顆粒影音效果 | 16 | video | video · recordSeconds · gain · playSpeed · grainSpeed · grainSize · jitter · reverb · room · delay · feedback · echo · smear · reverse · crt · glitch |
| 38 | Video Resizer · 影片改尺寸 | 4 | video | video · mode · aspect · stage |
| 39 | Video Sketch · 影片塗鴉 | 10 | video | video · color · line · highlight · motion · lineWidth · opacity · entrance · exit · stage |
| 40 | Webcam Set · 鏡頭背景 | 9 | 可用預設 | captureAfter · scale · choke · feather · smoothing · brightness · contrast · background · recordSeconds |
| 41 | Weirdcore · 實驗影像 | 20 | video | video · first · second · intensity · sharpen · contrast · saturation · grain · crunch · depth · offset · colorShift · decay · bleach · tracking · scanlines · colorBleed · tapeWarp · static · recordSeconds |
| 42 | Whisk · 參考圖混合 | 5 | prompt | prompt · variation · subject · scene · styleImage |

## 開始前檢查

- `--dry-run` 可用於預覽支援此參數的指令。先檢查工作內容、用量和輸出資料夾。
- `--max-credits 0` 對已知報價設限。個別工具未必有獨立報價，帳戶仍可能受額度限制。
- `--check-credits` 顯示工作前後餘額。遇到提示或中斷，先檢查專案和原工作，避免重複提交。
- 更多操作見 [Flow 使用指南](FLOW.md)、[安裝與練習](README.md) 和 [本機 HTTP](HTTP.md)。
