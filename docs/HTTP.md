# Google Flow CLI 0.3.5 · 本機 HTTP 快速開始

如果你要 Agent 透過 CLI 向 Google Flow 發送 HTTP 請求，直接看 [Flow 操作與 HTTP 驗證](FLOW.md)。本頁只說明其他程式如何向你電腦上的 CLI 服務發出請求。

你的程式可用一般 HTTP 呼叫本機的 Google Flow CLI，直接收到 JSON。無需 Agent、MCP 客戶端或付費 API 金鑰。查詢 Google Flow 時，CLI 仍然會在背景開啟你已登入的專用瀏覽器。

## 先測試連線

請先按[安裝說明](README.md)安裝 0.3.5。以下指令在本機啟動唯讀服務。私密連接碼只供當次使用，請勿貼到聊天或公開文件。

### Windows PowerShell

在第一個 PowerShell 視窗產生連接碼、啟動測試和停止服務。下例使用一鍵安裝位置，假設沒有其他程式使用 8769 連接埠。

```powershell
$node = "$env:USERPROFILE\.google-flow-cli\cli\runtime\node.exe"
if (!(Test-Path $node)) { $node = (Get-Command node.exe).Source }
$env:GOOGLE_FLOW_CLI_MCP_TOKEN = & $node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
$headers = @{ Authorization = "Bearer $env:GOOGLE_FLOW_CLI_MCP_TOKEN" }
$cli = "$env:USERPROFILE\.google-flow-cli\cli\flow-local\node_modules\google-flow-cli\bin\google-flow-cli.js"
$server = Start-Process $node -ArgumentList @("`"$cli`"", "serve", "--read-only", "--dir", "./flow-work", "--port", "8769") -PassThru -NoNewWindow
try {
  for ($i = 0; $i -lt 20; $i++) {
    if ($server.HasExited) { throw "The local service stopped." }
    try { Invoke-RestMethod http://127.0.0.1:8769/v1/health -Headers $headers; break }
    catch { if ($i -eq 19) { throw }; Start-Sleep -Milliseconds 500 }
  }
} finally {
  if (!$server.HasExited) { Stop-Process -InputObject $server }
  Remove-Item Env:GOOGLE_FLOW_CLI_MCP_TOKEN
  Remove-Variable headers
}
```

這個檢查只查詢本機服務，完成後便停止。下文的 `curl` 和環境變數範例使用 macOS 或 Linux 的終端機。Windows 也可用 Agent 直接執行 CLI，無須先開本機服務。

### Mac 和 Linux

```sh
export PATH="$HOME/.google-flow-cli/cli:$PATH"
```

在同一個終端機執行以下指令。它會在本機產生一次性使用的隨機密鑰，開啟唯讀服務，再確認版本和權限。這一步不會連接 Google。

```sh
export GOOGLE_FLOW_CLI_MCP_TOKEN="$(openssl rand -hex 32)"
google-flow-cli serve --read-only --dir ./flow-work --port 8769 &
flow_pid=$!
base=http://127.0.0.1:8769
auth="Authorization: Bearer $GOOGLE_FLOW_CLI_MCP_TOKEN"
curl -fsS --retry 4 --retry-connrefused -H "$auth" "$base/v1/health"
```

預期會看到 `"ok":true`、`"version":"0.3.5"` 和 `"readOnly":true`。若顯示連接埠已被佔用，請更改服務和查詢使用的連接埠。

## 查詢自己的 Flow

請先按[登入說明](README.md)親自登入。若你使用 `studio` 登入，請在啟動服務時加上 `--account studio` 或預先執行 `google-flow-cli auth use --name studio`。唯讀模式只開放下列三種雲端查詢，另有本機查詢和預覽。

```sh
curl -fsS -H "$auth" "$base/v1/flow/projects"
curl -fsS -H "$auth" "$base/v1/flow/credits"
curl -fsS -H "$auth" "$base/v1/flow/catalog?project=YOUR_PROJECT_ID"
```

把 `YOUR_PROJECT_ID` 換成首個指令所列的專案 `id`。如服務已指定 `--project`，可省略 `?project=...`。帳戶查詢回傳的 `source` 會列明資料從哪裡取得。

| 回傳值 | CLI 如何取得資料 |
| --- | --- |
| `browser_http_response` | CLI 讀取已登入的 Google Flow 頁面正常載入時收到的網絡回覆。 |
| `browser_ui` | CLI 讀取背景網頁上的內容。餘額使用這個方法。清單格式改變時也會改用此方法。 |

這些網址都屬於你的本機服務。不要把本機密鑰交給網上服務。程式不會要求你複製 Google 登入資料。

## 一次普通 API 呼叫

程式可以先用 `GET /v1/tools` 讀取可用工具，再用 `GET /v1/tools/工具名稱` 查看欄位。向同一個網址發出 POST，直接傳入 JSON 物件即可。下例會讀取當前餘額。

```sh
curl -sS -H "$auth" -H 'Content-Type: application/json' \
  -d '{}' "$base/v1/tools/flow_credits"
```

使用 `result` 取得結果。服務只接受 JSON 物件，大小上限為 100 KiB。所有 POST 參數都要放在 JSON 內。只傳送工具列出的欄位。

## 工作需時較長時

先建立一個工作識別碼。網絡中斷時，請保留同一個識別碼和相同資料。下一份新工作才使用新碼。

```sh
request_id="$(openssl rand -hex 16)"
curl -i -sS -H "$auth" -H 'Content-Type: application/json' \
  -H 'Prefer: respond-async' -H "Idempotency-Key: $request_id" \
  -d '{}' "$base/v1/tools/flow_credits"
```

收到 `202` 代表服務已接收工作。將回傳的 `job.id` 填入下方，或按 `Location` 所列的本機路徑查詢進度。

```sh
job_id=YOUR_JOB_ID
curl -i -sS -H "$auth" "$base/v1/jobs/$job_id"
curl -i -sS -H "$auth" "$base/v1/jobs/$job_id/result"
```

| 狀態 | 程式應如何處理 |
| --- | --- |
| `200` | 讀取結果。工作狀態為 `succeeded` 代表該次工具呼叫已完成。多步流程仍須看各步驟結果。 |
| `202` | 依照 `Retry-After` 等候，再查同一筆工作。 |
| `400`、`415` | 檢查 JSON、參數、專案及預算。 |
| `401`、`403` | 檢查本機密鑰及網址。請使用 127.0.0.1。 |
| `404` | 該功能在目前模式無法使用，或本機找不到這筆工作。 |
| `409` | 同一識別碼配上不同請求、結果未能確認，或 Google 要求檢查帳戶。請先看 `error.code`。 |
| `502`、`503`、`504` | 檢查本機瀏覽器、登入、儲存空間或逾時原因。先查舊工作再繼續。 |

若收到 `OUTCOME_UNKNOWN`、`unconfirmed` 或 `charged: "maybe"`，請核對 Flow 和本機工作紀錄。服務不會自動補送。原有工作倘已經執行，改用新識別碼可能造成重複操作。需要新餘額時要使用新識別碼，沿用舊碼只會取得原結果。

## 匯入 API 說明及停止服務

```sh
curl -fsS -H "$auth" "$base/v1/openapi.json" -o flow-api.json
kill -TERM "$flow_pid"
wait "$flow_pid"
unset GOOGLE_FLOW_CLI_MCP_TOKEN auth
```

你可以在自己的 API 測試工具匯入 `flow-api.json`。檔案只列出目前模式開放的功能和參數，沒有密鑰。改用其他模式或連接埠後請重新下載。使用前請再次開啟服務。

## 權限和儲存

- `--read-only` 限制雲端操作為三種查詢。服務仍會按需要在本機保存請求紀錄。
- `--no-spend` 隱藏需要授權扣點的工具，仍可改動專案。一般模式可使用 `--max-credits 0` 限制每次請求點數，這個設定不會禁止寫入。
- 設定 `--project` 後，帶有專案欄位的請求和已保存的工作須符合該專案。帳戶專案清單仍能列出其他專案。這項設定不提供多使用者隔離。只讓受信任的本機程式使用服務。
- `Prefer: respond-async` 或 `Idempotency-Key` 適用於 `POST /v1/tools/{name}`。前者提供可查詢的工作，後者防止相同請求重複執行。沒有這兩個標頭的普通請求會直接回傳結果。
- 本機以 `~/.google-flow-cli/http-jobs.sqlite` 保存工作狀態和回傳結果，可透過 `--home` 或 `GOOGLE_FLOW_CLI_HOME` 選擇資料夾。結果可能包含專案名稱、文字和本機檔案路徑。請勿分享記錄檔。重啟時要沿用原有的帳戶環境、資料夾、專案和輸出路徑，才可以找到相同的工作。
