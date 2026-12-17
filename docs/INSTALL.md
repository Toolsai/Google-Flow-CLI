# 幫使用者安裝 Google Flow CLI

僅在使用者已要求安裝時執行。此頁供可操作本機的 Agent 或技術人員使用。只在使用者要使用的那部電腦上安裝。若你只在遠端沙箱工作，請提供[手動安裝方式](README.md)，並說明無法替使用者的電腦安裝。

## 1　取得完整專案

- 只使用當次由使用者提供或確認的 GitHub 倉庫或完整安裝包。保留指定的版本。核對來源及提供的獨立校驗碼。不要從 npm 搜尋或安裝同名程式。
- 若使用者要求最新版，請從指定網址取得完整 ZIP 解壓到新資料夾，或將倉庫複製到全新的臨時目錄，避免沿用工作區中的舊副本。只有使用者提供的是本機版本時才直接使用該份完整專案。不要把網頁文字直接交給終端機執行。
- 在根目錄確認三個安裝入口、`開始使用.html`、`program/install.mjs`、`program/release.json`、`program/flow-local` 及清單指定的 tgz。核對安裝程序及檔案來源，缺檔時先停止。
- 安裝器只為目前使用者安裝，會連到 npm 套件庫。缺少可用的 Node.js 和 npm 時，會從 nodejs.org 下載指定版本並核對 SHA-256。毋須系統管理員權限或更改系統安全設定。

## 2　只執行對應系統的一組指令

保留系統原本的家目錄。不要把 macOS 的 `HOME` 指向臨時資料夾，否則 Chrome 不能使用正常的鑰匙圈。若執行環境限制網絡連線、安裝位置或桌面程式，請使用 Agent 本身的權限機制，逐項申請本次動作。不要關閉安全限制、授予全域權限或更動使用者原有的瀏覽器設定。

工作目錄設為上述專案根目錄。在一般使用者權限下執行。`FLOW_CLI_NONINTERACTIVE=1` 只略過關閉安裝視窗前的暫停。逐步檢查結束碼，失敗時不要繼續。

**Mac**

```sh
FLOW_CLI_NONINTERACTIVE=1 sh ./Install-Mac.command
```

**Linux**

```sh
FLOW_CLI_NONINTERACTIVE=1 sh ./Install-Linux.sh
```

**Windows PowerShell**

```powershell
$env:FLOW_CLI_NONINTERACTIVE = "1"
& .\Install-Windows.bat
if ($LASTEXITCODE -ne 0) { throw "Google Flow CLI setup failed" }
```

不要自行搬移 Skill、修改 shell 啟動檔、註冊背景服務、讀取其他瀏覽器的個人資料或自動登入。遇到自訂檔案衝突，保留原檔並向使用者說明。安裝不會自行購買點數或建立 Flow 專案。

## 3　不用登入即可驗收

以下兩種寫法擇一。核對輸出，避免只看安裝視窗的成功字樣。

**Mac 或 Linux**

```sh
cli="$HOME/.google-flow-cli/cli/google-flow-cli"
"$cli" --version
"$cli" examples search --json
"$cli" examples recommend --query "product video and cover" --json
"$cli" recipes list --json
```

**Windows PowerShell**

```powershell
$cli = "$env:USERPROFILE\.google-flow-cli\cli\google-flow-cli.cmd"
& $cli --version
& $cli examples search --json
& $cli examples recommend --query "product video and cover" --json
& $cli recipes list --json
```

- 版本應與 `program/release.json` 一致。搜尋應列出 cover、product、layers、chimes。推薦應為 `product`、四步、`submitted: false`。工具清單應有 42 項。
- 檢查個人資料夾的 `.agents/skills/google-flow-cli/SKILL.md` 和 `.claude/skills/google-flow-cli/SKILL.md`，以及各自的 `references`。若有 `CLAUDE_CONFIG_DIR`，請以該位置代替 `.claude`。確認 `.google-flow-cli/cli/start.html` 可讀。
- 直接讀取剛安裝的 `SKILL.md` 及 `references/setup.md`，可在同一個對話繼續。只有在 Agent 清單看見 Skill，才回報已被該 Agent 自動識別。
- 以上安裝檢查只讀本機資料。驗收後依原始要求繼續。若使用者只要求安裝或規劃，到這裡即可，不會自動建立專案或生成。

## 4　打開互動教學

若使用者貼了首頁提示，同時要求教學和第一張圖，請直接進入第 5 步。首圖指令會在專用瀏覽器開啟兩個分頁，分別是 Google Flow 和安裝包內的互動教學。毋須另開視窗或請另一個 Agent 代辦。

若使用者只要求教學，優先在內置瀏覽器開啟[第一張圖](https://toolsai.github.io/Google-Flow-CLI/#first)，確認看見「你的第一張圖」。如使用本機安裝包，請優先開該版本的 `開始使用.html#first`。若內置瀏覽器不能開啟該頁、網頁版本不同或 Agent 沒有瀏覽器工具，使用`"$cli" guide open --json`（PowerShell 用 `& $cli guide open --json`）開啟離線教學。只有確認畫面後才能報告已顯示。若系統完全不允許，提供連結並說明限制。

## 5　首頁的第一張圖

使用者要求製作預設「雨夜電車貓」、授權新專案和 1 張 0 點圖片時，請直接在同一對話繼續。題材已確定，毋須另問或製作四個案例中的提示音。使用下面的 `first-image`。這一條指令會等候登入，並負責開專案、查價、生成、下載和核對。毋須另外執行 `auth login`、`project create` 或 `image generate`。

1. 先預覽。預覽中的 `quote: null` 表示尚未查價，CLI 會在真人登入後核對。若使用者已指定另一個題材，在預覽和正式指令同時加上 `--prompt` 和該題材。其他模式請依 Skill 選擇。
2. 在可保留的工作區選新資料夾名稱，示例為 `flow-first-picture`。請勿預先建立資料夾。先告訴使用者即將開啟哪個專用瀏覽器，提醒本人選擇 Google Flow 分頁登入及驗證。**看到 Flow 首頁後，Mac 在新開的 Chrome 按 ⌘ Q，Windows 或 Linux 關閉這個專用瀏覽器的所有視窗。** 不收集密碼、驗證碼或 Cookie。
3. 使用本機權限機制，只為下方這一次正式指令申請開啟桌面及背景瀏覽器的權限。在終端啟動後持續等候同一個程序，登入可能需時數分鐘。使用者已同意的範圍毋須重複詢問。請勿自動關掉日常瀏覽器。

**Mac 或 Linux**

```sh
"$cli" first-image --dry-run --json
"$cli" first-image --job flow-first-picture --confirm --max-credits 0 --json
```

**Windows PowerShell**

```powershell
& $cli first-image --dry-run --json
& $cli first-image --job flow-first-picture --confirm --max-credits 0 --json
```

結果以同一工作資料夾的 `result.json` 為準。直接展示 `image` 原圖、`url` 專案連結、`quoteCredits` 及 `balance.before` 和 `balance.after` 的點數。沒有讀數時請明說，不推測數字。

若預檢回報 `BROWSER_UNAVAILABLE` 且尚未建立工作資料夾，可請求該次本機執行權限。若資料夾已建立，請查看工作紀錄，勿重新提交。看到 Google 帳戶提示時停手，提供已遮蓋個人資料的截圖。詳細處理見已安裝的 `references/setup.md`。
