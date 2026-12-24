# Taiyaki Rush · Wix owner setup

This package targets [Local Konbini](https://localkonbini.wixsite.com/localkonbini). Rush has its own global Top 10. Visitors can play and save three initials without a login. The offline edition keeps its own scores and never uploads them.

**Leave Taiyaki Hop in place.** Do not replace its embed, backend files, collections, hooks or page code. Wix routes both games through one site file. The only shared edit is adding one marked block. Publishing and site quotas affect both games.

## 1. Prepare

1. From the [Rush repository](https://github.com/tarynkimball/taiyaki-rush), select **Code → Download ZIP**. Extract it on a computer and open the folder containing WIX.md. Open files with a plain text editor. Copy each file's entire contents without its filename. No terminal, additional hosting, keys or page messages are required.
2. Open **Edit Site** with CMS, backend and publishing access. In Wix Editor enable **Dev Mode → Turn on Dev Mode**. In Studio open **Code** and enable coding if asked.
3. Save a dated copy of **Backend → http-functions.js** outside Wix. Check for unpublished changes with the site team. Open the published Hop trophy and record the current board for comparison. Check remaining CMS storage and request allowances.
4. Create a new blank page called **Taiyaki Rush**. Hide it from the menu during testing. Anyone with the URL can still visit. Keep the current Hop page unchanged.

## 2. Create one new private collection

Open **CMS → Create Collection → Start from scratch**. Choose multiple items. Set the collection ID to exactly **TaiyakiRushScores**. If that ID already exists, verify its ownership before continuing. In **Permissions & privacy**, choose advanced permissions and restrict **view, add, update and delete** to admins only. Remove visitor and member permissions. Save.

Under **Manage Fields → Add Field**, check the field **keys**, including case.

| Display name | Field key | Type |
| --- | --- | --- |
| Initials | name | Text |
| Points | score | Number |
| Hidden | hidden | Boolean |

Keep the built-in ID and created date. Leave Title optional. No dataset or data hook is needed. Use the **Live** collection for published checks if Sandbox is enabled. Start empty. The backend sets hidden to false for new scores.

## 3. Install the backend with saves disabled

1. In **Code Files → Backend → +**, create a regular JavaScript file **taiyakiRush.js**. Choose a private .js file, not a web module. Paste [wix/backend/taiyakiRush.js](wix/backend/taiyakiRush.js). Keep **writesEnabled = false**. This switch belongs to Rush alone.
2. Open the existing **Backend → http-functions.js**. Search for taiyakiRush and handleRush to avoid duplicate definitions. If absent, place the cursor on a new line **after the last line** and paste [wix/append-routes.txt](wix/append-routes.txt) once, outside all other functions. Keep all existing imports and exports. Only create http-functions.js if there is none. Leave data.js untouched.
3. Save. Resolve any editor errors before publishing. The three new exports serve GET, OPTIONS and POST at the following exact address. See [Wix HTTP functions](https://dev.wix.com/docs/velo/velo-only-apis/wix-http-functions/introduction) for routing and publication.

    https://localkonbini.wixsite.com/localkonbini/_functions/taiyakiRush

## 4. Connect the game

1. On the new page choose **Add Elements → Embed Code → Embed HTML**. Select **Enter Code → Code**. Paste all of **dist/taiyaki-rush-wix.html** from a text editor. Use the extracted file because GitHub may truncate large file previews. The other build, **dist/taiyaki-rush.html**, is for offline play only. The roughly 5 MB of text includes graphics, music and the leaderboard address. Check that the final line ends in --> if the editor appears to truncate the paste. Click **Update**.
2. Set the embed width to fit its container. Try 960 × 640 on desktop and 360 × 600 on phones. Check mobile layout separately, keeping the entire game visible. Controls stay inside the frame. No element ID or page script is required.
3. Save and **Publish**. Use the published page in a fresh browser tab for testing. Preview alone does not install production routes.

## 5. Verify reads before enabling saves

1. Open Rush. Expect **Global Top 10 · Read only** and a working trophy with an empty board. Open Hop separately and verify the original scoreboard still loads. Stop here if either check fails.
2. If Rush says offline, open browser developer tools → **Network**, reload, filter for **taiyakiRush**, and select the GET. Expect HTTP 200 with game equal to taiyaki-rush, writesEnabled false and rows empty. Opening the endpoint directly lacks the embed origin and can return 403.
3. For a 403 or CORS error inspect **Request Headers → Origin** on that published embed request. The expected origin is **https://localkonbini-wixsite-com.filesusr.com**. If Wix uses another host, verify it belongs to your published Rush embed. Set only **gameOrigin** in taiyakiRush.js to that exact HTTPS origin without a path or trailing slash. Never allow a wildcard or null. Republish and repeat both checks.
4. For 404 check route spelling, site address and publication. For 503 check collection ID, field keys, Wix logs and quotas. If no request appears, check the pasted HTML and browser console. For another domain or a duplicate site, change the single rushURL in the HTML text to the new published site's /_functions/taiyakiRush endpoint before pasting, then repeat the origin check. Never point a test site at the production board.

## 6. Enable saves and launch

1. Change **only** the line in **Backend → taiyakiRush.js** to `const writesEnabled = true;`. Save, publish and reload Rush. The read-only message should disappear.
2. Finish a two-minute round with positive points. Enter **TST** and select **Save Score**. Verify a highlighted row and a single new entry in Live TaiyakiRushScores. If it fails, check OPTIONS (204) and POST (200) in Network. Confirm another device sees TST via the trophy and Hop does not.
3. Set Hidden to true on that test row, save and reload Rush. Confirm TST disappears. Check mobile controls, audio and the trophy. Add the new page to the arcade menu and publish when satisfied.

## Operation and rollback

- All A–Z triples are allowed. Moderate by setting **Hidden** to true and saving. Set it back to false to restore. Reload the game to refresh. Keep hidden rows so a repeated submission cannot restore them. The backend uses a unique run ID and [Wix insert](https://dev.wix.com/docs/velo/apis/wix-data/insert).
- Scores sort highest first, then earliest saved, then ID. A tie with tenth place cannot displace it. The server rechecks rank at save time. Results may change before a player finishes entering initials.
- If the board is unavailable at round end, play continues without initials. Failed save attempts can retry from the same browser for 20 minutes while a menu is open. Blocked storage limits retries to the current page. There is no migration from Hop or the offline board.
- The endpoint is public. Origin checks and score validation cannot prove a real playthrough. Monitor abuse and shared site quotas. Older qualifying scores remain in CMS. Export and archive surplus rows as needed, keeping the visible leaders and recent hidden rows.
- To pause submissions, set Rush writesEnabled back to false and publish. To remove Rush, remove its page or embed, remove only the lines between and including BEGIN Taiyaki Rush and END Taiyaki Rush in http-functions.js, then remove the separate taiyakiRush.js file. Publish and check Hop again. Preserve the collection for recovery. Never replace the entire shared file with an older backup over someone else's changes.
