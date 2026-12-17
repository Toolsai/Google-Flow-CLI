# 讓 Agent 透過 CLI 使用 Google Flow

你下指令，Agent 執行 `google-flow-cli`，CLI 再向 Google Flow 送出工作。你也可以自行在終端機執行指令，毋須 Agent 或本機伺服器。請先按 [安裝說明](README.md) 登入你自己的專用瀏覽器。

## 從登入到第一張圖

只想查看教學可執行 `google-flow-cli guide open`。以下首圖指令會一併打開教學，只在同意建立新專案和生成一張圖片時執行最後一行。CLI 只接受 0 點，並會使用一次圖片額度。

```sh
google-flow-cli first-image --dry-run --json
google-flow-cli first-image --job first-picture --confirm --max-credits 0 --json
```

預設題材是「雨夜電車貓」，可加 `--prompt "你的畫面"`。程式會在獨立視窗開啟 Google Flow 和互動教學。本人在 Google Flow 分頁登入並退出這個專用瀏覽器後，CLI 會建立新專案，在 Flow 編輯器內核對價格，再經 HTTP 提交一次。CLI 會在同一個資料夾保存原圖、登入代號、工作紀錄和 `result.json`。後續操作可用 `--account` 加上回傳的代號。

遇到權限問題，請只授予該次指令的執行權限。如工作資料夾已存在，查 `result.json` 或用 `batch status --job first-picture --json` 查看已建立的佇列。不要另建工作重送。若登入時中斷，尚未建立佇列，請先核對原專用視窗和帳戶。

## 可以直接交給 Agent 的例子

> 請在我的 Flow 專案準備一張向日葵海報，先用 `--dry-run` 預覽。經我同意後，才以 `--web-http` 提交一次。只接受 0 點的報價。如未能確認結果，請先查看圖庫，避免重複提交。

> 請用 `image targets` 找出花瓶，準備把它改成深綠色。先用 `image edit --preview` 顯示選區，等我確認才生成。

## 哪些步驟需要網頁

| 用途 | 由誰發出請求 | 怎樣知道結果 |
|---|---|---|
| `project list --direct`、`tools list --direct`、`credits --direct`、`media list --direct` | CLI 確認登入，關閉 Flow 分頁，再透過背景連線直接查詢 Google | 顯示回覆狀態和查詢結果。餘額欄位有歧義時停止 |
| `media download --direct` | CLI 傳送指定素材編號，核對所屬專案，再直接下載原檔 | 核對檔案類型並輸出 SHA-256。私人連結不寫入報告 |
| `image generate --web-http` 和 `image i2i --web-http` | Flow 網頁選擇設定和準備請求，CLI 只傳送這次已確認的動作 | 下載原檔並把作品編號與 Google 回覆核對 |
| `image edit --web-http` | 登入的 Flow 網頁負責選取與預覽。CLI 只會對符合專案與原圖編號的局部修改傳送一次 | 從原圖歷史或另存的專案圖片取回結果，核對回覆編號 |
| `video generate --web-http` | 網頁設定片長與模型。CLI 核對報價、專案、提示及首幀編號後傳送一次 | 對照新影片的完整提示、下載成品，再核對圖庫或影片編輯頁的編號 |
| `tools run --tool "Transition Machine" --web-http` | 網頁準備兩段影片，CLI 核對同型號報價、接駁畫面及次序，傳送過場請求 | 在新增的影片中找出與 Google 回覆相符的編號，直接下載 MP4。只支援下文的 8 秒設定 |
| `tools run --tool "Blob Tracking"` | 網頁內的追蹤工具繪製效果，CLI 錄下工具畫布 | 無聲 WebM。沒有使用伺服器生成影片 |
| `image edit` 和 `tools run` | CLI 操作背景網頁中的選區、按鈕和畫布 | 檢查選區截圖、輸出檔及紀錄，部分工具由 CLI 讀取畫布或合成圖層 |

這些功能使用 Flow 網站的登入和權限。Google 網頁使用的請求格式包含 JSON，但仍需網頁準備當次生成動作。請勿把它當成 Google 承諾相容的公開 API。網頁更新、帳戶限制和每日用量都會影響結果。程式不會購買點數，不需要付費 API 密鑰。單次 0 點仍可能使用每日額度。

## 最簡單的用法

先查詢專案，將下文的 `PROJECT_ID` 換成你自己的專案編號。請用新的工作資料夾保存每個新作品。範例使用 macOS 或 Linux 的終端機。Windows PowerShell 請將跨行指令合成一行，移除行尾的 `\`，並按[安裝說明](README.md)使用 `google-flow-cli.cmd`。

```sh
google-flow-cli project list --direct --limit 5 --json
google-flow-cli tools list --direct --json
google-flow-cli credits --direct --json
google-flow-cli media list --project PROJECT_ID --direct --json
google-flow-cli media download --project PROJECT_ID --id MEDIA_ID --file original.mp4 --direct --json
```

下面的指令各產生一張圖片。先在指令末尾加上 `--dry-run` 可離線檢查設定。將 `photo.png` 換成你有權上傳的圖片或專案中的作品編號。

```sh
google-flow-cli image generate --project PROJECT_ID --model nano3 --prompt "A sunflower in a ceramic vase on a table by a window" --job flower --web-http --max-credits 0 --check-credits --json
google-flow-cli image i2i --project PROJECT_ID --model nano3 --reference photo.png --prompt "Keep the sunflower. Change the colour of the vase to green" --job vase --web-http --max-credits 0 --check-credits --json
```

- 同時用兩張圖時可以重複參數，例如 `--reference IMAGE_ID_A --reference IMAGE_ID_B`。請使用同一專案內目前可以選取的兩張圖片。回傳的 `verifiedInputs: 2` 表示請求包括兩個指定的編號，不能保證模型完整保留兩張圖的每項細節。
- CLI 在傳送前比對專案編號、已指定的素材編號和完整提示詞。若只吻合部分文字，CLI 會攔下這次要求。選區、色碼和移動位置由網頁準備，請先看預覽圖。
- `web-http.json` 記錄本次報價、回覆狀態、傳送次數和核對結果。成功的生成要有一次影片或圖片提交、HTTP 200 及 `matchingGoogleId: true`。`HTTP_UNCONFIRMED` 表示 CLI 無法核實其中一步，請先查看工作目錄及圖庫，避免再次提交。
- `--check-credits` 顯示帳戶在操作前後的餘額。其他裝置同時操作會影響差額。CLI 會保留已有成品，即使最後一次讀數失敗。
- `--web-http` 目前適用於上表中的單次操作。一般批量指令使用背景網頁。採用 CLI 的 Agent 可使用新選項，MCP 工具清單並不會自動增加對應的新指令。

## 用一張圖製作影片

將 `IMAGE_ID` 換成同一專案的首幀圖片編號。第一條指令只查看報價，第二條會提交一次，最多 3 點。這是例子的上限，每次費用以 Flow 顯示為準。

```sh
google-flow-cli video quote --project PROJECT_ID --start IMAGE_ID --model omni-flash --duration 3s --resolution 360p --aspect 9:16 --json
google-flow-cli video i2v --project PROJECT_ID --start IMAGE_ID --model omni-flash --duration 3s --resolution 360p --aspect 9:16 --prompt "The petals sway gently in a breeze. Soft ambient sound." --job flight --web-http --max-credits 3 --check-credits --json
```

純文字影片可把 `video i2v` 改成 `video t2v`，兩條指令都移除 `--start IMAGE_ID`。下面的例子為獨立的第二段影片，最多 3 點。

```sh
google-flow-cli video t2v --project PROJECT_ID --model omni-flash --duration 3s --resolution 360p --aspect 16:9 --prompt "A yellow flower blooms in the morning light" --job blossom --web-http --max-credits 3 --check-credits --json
```

CLI 分開核對兩種影片的請求，傳送紀錄中的 `mode` 為 `t2v` 或 `i2v`。若影片只有名稱，CLI 會比對完整提示詞，再從同一個圖庫項目的靜態縮圖或播放畫面打開影片，讀取編輯器的影片編號。出現同名片時會停止。首尾幀、參考素材、延長與改片仍使用原有的網頁模式。若 CLI 已下載影片但未能核對網頁回覆，請先播放工作目錄內的影片和檢查餘額，避免再扣點。

## 兩段影片之間的過場

先用 `media list --direct` 取得同一專案的兩段 16∶9 影片。選擇尺寸相同、名稱各自唯一的片段。把以下 `CLIP_A` 及 `CLIP_B` 換成素材編號或片名。這個例子先在本機檢查設定。

```sh
google-flow-cli tools run --tool "Transition Machine" --project PROJECT_ID \
  --set video=CLIP_A --set video2=CLIP_B --set duration=8 --set render=true \
  --prompt "Match the camera motion between the two clips." \
  --web-http --max-credits 10 --check-credits --dir bridge-01 --json --dry-run
```

移除 `--dry-run` 便會正式執行。這個例子最多接受 10 點。CLI 先讀取同一帳戶影片設定頁的 Veo 3.1 Lite、720p、8 秒、橫向、單片報價。專用工具沒有顯示獨立報價。CLI 會核對畫面上的 Lite、8 秒，並在送出前確認請求只包含一段 Lite 過場及已核實的兩個畫面編號。若同時有其他價格提示，CLI 會停止。實際扣點以帳戶紀錄為準。

- 工具先準備文字並在圖庫儲存兩張接駁畫面，再生成一段影片。前置步驟也會有 HTTP 請求。`posts` 只計影片提交次數。失敗時圖庫可能保留準備好的畫面。
- 若編輯器載入上次的片段，CLI 會按原檔內容及次序核對。兩段不符時會停止。確定要換掉編輯器中的片段時才加 `--set replace=true`。
- `transition.mp4` 是中間的過場，沒有附上前後兩段。`receipt.json` 記錄結果。中途斷線時，先查看 `web-http.json` 中的 `outputId`。如已有編號，可用 `media download --direct` 取回，毋須再次生成。若還沒有編號，先查閱圖庫及餘額。
- 如需合成三段，可將三個檔案路徑依次放入 JSON 陣列，使用 `google-flow-cli video assemble --clips clips.json --size 1280x720 --file movie.mp4`。這步只使用本機 FFmpeg。

## 追蹤影片中的亮點

```sh
google-flow-cli tools run --tool "Blob Tracking" --project PROJECT_ID \
  --set 'video=CLIP_TITLE' --set 'engine=Static threshold' --set geometry=Mesh \
  --set threshold=0.62 --set prefix=TAG- --set 'ink=#63FCE3' --set recordSeconds=3.04 \
  --max-credits 0 --check-credits --dir tracking-01 --json
```

替換 `CLIP_TITLE` 後執行。CLI 會錄下官方工具實際繪製的畫布，另存 `tracking.webm`。此檔沒有聲音，標籤編號會隨移動重新分配。這條路徑不依賴工具的「Record WebM」按鈕把影片存回圖庫。

## 在官方編輯器調整一張圖

先用 `google-flow-cli media list --project PROJECT_ID --json` 找出目前顯示的圖片編號。以下例子適用於一張左邊有書本、中央有花瓶的直幅圖片。請依自己的圖片調整位置與 Flow 顯示的物件名稱。

Flow 會把同一作品的多個版本放在一起。改圖或去背後，圖庫顯示的編號可能會改變。若原圖仍然可見，直接使用下方的 `image targets` 即可。

找不到舊圖時，先用 `image history` 查看記錄。將 `IMAGE_ID` 換成圖庫目前顯示的圖片編號。輸出中只有目前的版本會標記 `selected: true`。需要換回舊圖時，才執行第二條指令，將 `VERSION_ID` 換成同一張圖片記錄中的目標編號。這會改變圖庫的顯示版本，保留其他版本，毋須重新生成。之後請用選好的版本編號操作。

```sh
google-flow-cli image history --project PROJECT_ID --id IMAGE_ID --no-spend --json
google-flow-cli image select --project PROJECT_ID --id IMAGE_ID --version-id VERSION_ID --no-spend --json
```

CLI 可以先請 Flow 辨認圖中的物件，這一步只會讀取選區。

```sh
google-flow-cli image targets --project PROJECT_ID --id IMAGE_ID --no-spend --json
```

從 `targets` 取出想修改的物件名稱 `expect` 和落點 `at`。若 `at` 為 `null`，可根據 `bounds` 選用矩形方式，再檢查預覽。每次改圖後請重新讀取新版本，Flow 可能為同一件物件改名。

把以下內容存成 `changes.json`。

```json
{
  "changes": [
    {"at": [0.163, 0.585], "expect": "Book", "move": [0.846, 0.460]},
    {"box": [[0.123, 0.885], [0.282, 0.940]], "remove": true},
    {"at": [0.580, 0.620], "expect": "Vase", "color": "#01807D"}
  ]
}
```

```sh
google-flow-cli image edit --project PROJECT_ID --id IMAGE_ID --input changes.json --dir preview --preview --no-spend --json
google-flow-cli image edit --project PROJECT_ID --id IMAGE_ID --input changes.json --dir final --max-credits 0 --check-credits --json
```

1. 第一條指令只到預覽，請先看 `preview/selection.png`。第二條才會送出。確認作品後，可查看 `final/edit.json`、`version.json` 和成品。畫面位置以原圖左上角為零，右下角為一。程式會扣除畫布留白。
2. 每項用 `at` 與 `expect` 指定物件，或用 `box` 指定左上和右下兩點。若選中的名稱不符就停止。移動、移除及改色可同時指定一至五項。
3. 框選後局部改字可單獨用 `{"changes":[{"box":[[0.54,0.53],[0.62,0.57]],"prompt":"Change the label to SPRING."}]}`。抽取或去背各用一項，例如 `{"changes":[{"at":[0.58,0.62],"expect":"Vase","extract":true}]}`。去背時把 `extract` 換成 `removeBackground`。單獨裁切用 `{"crop":"1:1"}`，也可選 `16:9` 或 `9:16`。生成結果的字形、色值和細節可能有偏差。

若要用 CLI 傳送局部改圖請求，在第二條指令加上 `--web-http`，同一張圖只選一種方式提交。可傳送選區的文字指令、抽取、去背，或移動、刪除與換色組合。純裁切使用編輯器。兩種方式都需要登入的背景頁面。

抽取工具可以另存無標題的 PNG。CLI 會從專案找出同時符合當次回覆和新增清單的作品。可用 `media list --all` 或 `media download --id` 取得無名檔案。參考圖選單可能有多張同名的「Untitled」，CLI 會比較原圖和選單中的縮圖。若無法唯一辨認，可先下載原檔，改用本機路徑。

## 官方工具

傳入圖片編號時，CLI 會先查圖庫。遇到兩張同名圖片或沒有標題的圖片，CLI 會比對選單中的縮圖，只會選取唯一相符的圖片。影片仍然需要可辨認的唯一名稱。

Mask Magic 可能在重開時直接恢復上一張圖片。如果 CLI 在選圖時停止，請先打開工作資料夾的 `editor.png`，確認原圖及編輯狀態。確認是想改的圖片後，可移除 `image` 參數並指定 `--set current=true`。如果已經按了 Go，應先查閱圖庫和餘額，避免重複提交。

```sh
google-flow-cli recipes schema --tool "Sticker Maker" --json
google-flow-cli tools run --project PROJECT_ID --tool "Sticker Maker" --set photo=IMAGE_ID --set 'selection=[[0.32,0.5],[0.47,0.53],[0.58,0.66]]' --set cutoutOnly=true --dir sticker --max-credits 0 --check-credits
google-flow-cli image layers --project PROJECT_ID --input photo.png --dir layers --max-credits 0 --check-credits
google-flow-cli image svg --project PROJECT_ID --prompt "A simple floral badge" --set headline=SPRING --dir badge --max-credits 0 --check-credits
```

可用 `--dry-run` 檢查所有參數。畫布上的筆跡與物件位置需要按實際素材調整。Poster Designer 可以用 `--set 'typeCenter=[0.30,0.074]'` 將標題移到海報左上方。分層 SVG 可包含點陣圖，文字仍可單獨編輯。工具只要顯示明確超過限額的報價，CLI 就會停止。有些工具只顯示一般用量提示，無法以這個選項保證所有功能免費。請核對實際餘額與[帳戶適用額度](https://support.google.com/flow/answer/16729550?hl=en)。

## 生成太密或出現提示時

CLI 預設不設固定間隔。查閱現有結果及本機預覽無須等待。

- `--min-interval` 接受整數秒數。加上 `--dry-run --json` 可在 `minIntervalSeconds` 檢查設定。`config set --key min-interval --value SECONDS` 可儲存個人的偏好，請將 `SECONDS` 換成秒數。單次指令優先，`config unset --key min-interval` 會清除預設。
- 多次按鍵的工具也會等候。例如 Converge 先建立向量圖，再製作成品。Scene Explorer、Scout360、Story Sketch 的每一格、Storyboard Studio、Image Editor 和 Sticker Maker 也會在 CLI 主動執行的生成步驟間等候。Flow 在一次按鍵後自行生成多個版本的時間、其他瀏覽器、裝置和 MCP 呼叫由各自的程式決定。
- 遇到 Google 異常活動提示，CLI 停止並嘗試保存提示本身的截圖，JSON 的 `screenshot` 會指出位置。提示若太快消失，可能無法截圖。請依 [Google 的處理指引](https://support.google.com/flow/answer/16353333?hl=en) 檢查帳戶。若工具在等待結果時也顯示另一段錯誤訊息，CLI 會嘗試把兩段訊息分開保存，編輯器截圖的位置見 `editorScreenshot`。
- 一般生成工作、圖片版本、選區或 HTTP 核對遇到問題時，CLI 也會嘗試保存當前專案的局部截圖，放在工作資料夾或登入環境的 `notices` 子目錄。截圖可能含有同一專案的其他作品，分享前請先查看。
- 工作中斷可先執行 `google-flow-cli batch status --job flower --json`。這條指令只讀本機。若曾擷取提示，`screenshots` 會列出圖片，`reviewRecorded` 表示這次工作曾保存帳戶警示。一般生成錯誤的截圖以 `flow-error-` 開頭，帳戶警示則以 `flow-notice-` 開頭。請勿用舊截圖推斷帳戶目前狀況。
- 有 HTTP 紀錄時，`transport.verified` 表示該次工作是否完成傳送核對。單看 `status: 200` 或 `quoteCredits` 均不能確定生成成功或實際扣點。狀態為 `sending` 時請先檢查原有工作及餘額。
- 確認要接續才執行 `google-flow-cli batch run --job flower --check-credits`。一般編輯器和工具使用各自的輸出目錄，無法用批量佇列復原。
- 如果編輯已得到新版本編號，卻尚未下載，請用 `google-flow-cli media download --project PROJECT_ID --id NEW_VERSION_ID --file recovered.png` 取回原作。檔名副檔名請配合實際格式。不要再送相同編輯。
- 請勿將登入資料、工作資料夾、私人圖片或含有其他專案內容的截圖放進發佈包。
