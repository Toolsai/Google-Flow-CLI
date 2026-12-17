# Google Flow CLI 0.3.6

獨立開發的非官方工具。安裝程式只處理目前使用者的 CLI、教學和 Skill，不替你安裝 Agent、修改全機 PATH、連接 MCP 伺服器或登入 Google。

[打開互動教學](https://toolsai.github.io/Google-Flow-CLI/) 即可體驗拆圖層、播放實測影片或搜尋 42 款工具的提示詞。專案根目錄的「開始使用.html」和安裝後的 `~/.google-flow-cli/cli/start.html` 也提供同一份離線教學。

## 安裝

完整解壓後執行一個檔案。請先確認 ZIP 來源及核對碼。首次需要連網到 npm 套件庫，如需專用 Node.js 亦會連到 nodejs.org。

| 系統 | 安裝檔 | 正式登入用的瀏覽器 |
|---|---|---|
| macOS | Install-Mac.command | Chrome |
| Windows 10/11 | Install-Windows.bat | Chrome 或 Edge |
| Linux 桌面 | Install-Linux.sh | Chrome 或 Chromium |

安裝器優先使用現有的 Node.js 22.13 或以上及 npm。若缺少，會在支援的 x64 或 ARM64 系統下載 Node.js 24.19.0，核對 SHA-256，安裝專用執行檔及其授權文件。Linux 需要相容的 glibc、tar、gzip、curl 或 wget 和 SHA-256 工具。Windows 下載時需要系統的 curl、certutil、findstr、tar。若電腦限制執行未簽署程式，請先核實來源和政策，不要關閉安全設定。若 Linux 開成文字，在解壓位置開啟終端機，執行 `sh ./Install-Linux.sh`。

## 第一張圖

把[首頁安裝提示](https://toolsai.github.io/Google-Flow-CLI/#install)貼給本機 Agent。若已安裝，可直接說「用 Google Flow CLI 在新專案做預設雨夜電車貓，我會親自登入，確認 0 點才做 1 張，顯示原圖和前後點數。」

專用視窗會開啟 Google Flow 和互動教學。請在 Google Flow 分頁登入。看到 Flow 首頁後，在這個專用 Chrome 按 **⌘ Q**（Mac），或關閉該專用瀏覽器的所有視窗（Windows 和 Linux）。CLI 會繼續查價及生成。若沒有權限啟動瀏覽器，請只批准當次操作。請保留原工作資料夾，方便核對成品。

## 讓 Agent 推薦

開啟新的 Codex 或 Claude Code 本機對話，指定 Google Flow CLI 和成品。試試以下其中一句。

- 「請用 Google Flow CLI 規劃咖啡廣告短片與封面，只推薦流程。」
- 「用 Google Flow CLI 把現有海報拆出透明圖層，先解釋步驟。」
- 「用 Google Flow CLI 找一個可以離線測試中斷接續的案例。」

推薦功能以中英文關鍵字比對四份本機案例。Agent 再根據你的要求調整內容。各 Agent 的自動選用會受版本、權限和設定影響。未有反應時，直接指定 `$google-flow-cli`（Codex）或 `/google-flow-cli`（Claude Code），或請 Agent 讀下方的 SKILL.md。無需另外安裝 MCP。

## 在終端機使用

只在目前的終端機把啟動檔加入搜尋路徑。亦可直接使用完整路徑。Windows 執行時可把指令開頭換成 `google-flow-cli.cmd`。

Mac 或 Linux

```sh
export PATH="$HOME/.google-flow-cli/cli:$PATH"
```

Windows PowerShell

```powershell
$env:Path = "$env:USERPROFILE\.google-flow-cli\cli;$env:Path"
```

以下指令只讀取本機資料。`examples search` 列出案例，`recipes list` 列出個別 Flow 工具。`examples copy --name starter --dir first-steps` 可另存練習檔。

```sh
google-flow-cli --version
google-flow-cli examples search --json
google-flow-cli examples recommend --query "直式商品短片和封面" --json
google-flow-cli examples recommend --query "已有海報需要拆層" --json
google-flow-cli recipes list --json
google-flow-cli doctor --json
```

`examples copy --name product --dir my-plan` 會在新的資料夾寫入 workflow.json。可選 cover、product、layers、chimes。若使用已存在的圖庫圖片拆層或作為商品短片首幀，將 `--input IMAGE_ID` 加到推薦指令並取用回傳的 `workflow`，可以省去出圖。搜尋不寫檔，推薦不會執行工作。MCP 已連接時用 `search_examples` 和 `recommend_workflow`，唯讀模式也可使用。

## 登入和點數

需要使用 Flow 時，先自行執行 `google-flow-cli auth login --manual --name studio`，在專用瀏覽器完成登入。不要傳送密碼、驗證碼或瀏覽器資料給 Agent。遇到鑰匙圈提示不要重設。影片、本機音訊和截幀等工作可能另需 FFmpeg 和 FFprobe。正式生成受帳戶權限及點數限制，案例中的 0 是預算上限。請先查價。詳見 [流程與操作](FLOW.md)、[工具清單](CAPABILITIES.md)、[本機 HTTP](HTTP.md)。

## 檔案、更新和移除

`~` 代表個人資料夾，Windows 使用 `%USERPROFILE%`。可在安裝完成後移走或刪除解壓檔。重裝或更新請用新 ZIP 的安裝程式。

- 本機程式在 `~/.google-flow-cli/cli`。
- Codex 指南在 `~/.agents/skills/google-flow-cli/SKILL.md`。
- Claude Code 指南在 `~/.claude/skills/google-flow-cli/SKILL.md`。若已設定 CLAUDE_CONFIG_DIR，請用該目錄代替 ~/.claude。
- 若同名目錄由你建立或修改，安裝程式會停止。先備份、改名並保留原檔，再重新安裝。安裝失敗時不要重設帳戶。
- 移除時先結束使用此工具的工作。只移走上述 cli 和兩個 google-flow-cli 目錄，請保留個人的帳戶資料、其他 Skill 和作品。安裝程式不會自動移除舊版的獨立安裝。
