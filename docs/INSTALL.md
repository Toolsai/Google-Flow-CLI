# 幫使用者安裝 Google Flow CLI

僅在使用者已要求安裝時執行。此頁供可操作本機的 Agent 或技術人員使用。只在使用者要使用的那部電腦上安裝。若你只在遠端沙箱工作，請提供[手動安裝方式](README.md)，並說明無法替使用者的電腦安裝。

## 1　取得完整專案

- 只使用當次由使用者提供或確認的 GitHub 倉庫。保留指定的版本。核對來源及提供的獨立校驗碼。不要從 npm 搜尋或安裝同名程式。
- 如已有完整專案，直接使用。若只有 GitHub 連結，取得該倉庫的完整 ZIP，解壓到新資料夾，或將倉庫複製到新的臨時目錄。不要把網頁文字直接交給終端機執行。
- 在根目錄確認三個安裝入口、`開始使用.html`、`program/install.mjs`、`program/release.json`、`program/flow-local` 及清單指定的 tgz。核對安裝程序及檔案來源，缺檔時先停止。
- 安裝器只為目前使用者安裝，會連到 npm 套件庫。缺少可用的 Node.js 和 npm 時，會從 nodejs.org 下載指定版本並核對 SHA-256。毋須系統管理員權限或更改系統安全設定。

## 2　只執行對應系統的一組指令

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
- 若 Agent 尚未重新整理 Skill，直接讀這次安裝的 SKILL.md 完成教學，並請使用者開新對話。只有實際在 Agent 清單看見它，才回報已被該 Agent 識別。
- 測試不得登入、上傳、生成或消耗 Flow 點數。使用者要求正式製作時另按 Skill 處理。

## 4　向使用者交付第一課

用使用者的語言簡短交代實測的版本、工具數量、案例和 Skill 安裝位置。依使用者要求打開已安裝的 `~/.google-flow-cli/cli/start.html`，讓使用者可以在刪除下載檔後繼續使用。如內置瀏覽器無法打開本機檔案，請改開[線上互動教學](https://toolsai.github.io/Google-Flow-CLI/)，並附上離線檔案的絕對路徑連結。

使用者想開始創作時，先問想做甚麼。如果已指定題材，直接推薦合適的工具或案例。例如「讓我這張海報上的電車飛起來」可以先拆圖層，再做視差影片。說明需要的素材、預計用量和交付檔案。需要登入時，說明將打開哪個瀏覽器，交由本人處理。取得素材和點數授權後才正式製作，完成後提供成品位置及實際用量。
