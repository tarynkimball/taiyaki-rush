# Add Taiyaki Rush to Local Konbini in Wix

This guide adds a **new game page and a new global Top 10** to [Local Konbini](https://localkonbini.wixsite.com/localkonbini). You can copy and paste the supplied files without writing code. Use a computer and a Wix account that can edit code, manage CMS collections and publish the site.

> **Protect Taiyaki Hop.** Never paste over selected text in an existing shared Wix file. The only shared file you will edit is **http-functions.js**. You will add six lines at the very bottom. If anything looks different, stop before publishing.

| You will create | Leave these alone |
| --- | --- |
| A blank page named **Taiyaki Rush** and a new HTML box | Hop’s page and existing game box |
| A collection named **TaiyakiRushScores** | **TaiyakiScores** and **TaiyakiGuards** belong to Hop |
| A file named **taiyakiRush.js** | **data.js**, all existing code and Hop’s save settings |

Already installed Rush? For a game-only update, back up the existing **Rush** HTML and replace just that box’s contents with the new Wix HTML from step 5. Skip the collection and code setup. Never paste the six lines twice.

## 1. Get the files and make a backup

1. Open the [Rush repository](https://github.com/tarynkimball/taiyaki-rush) and select **Code → Download ZIP**. Extract it and open the folder containing WIX.md. Keep this folder open.
2. Open the published Hop game in another tab. Click the trophy and take a screenshot of the scores for comparison.
3. In Wix, open **Local Konbini → Edit Site**. Check that the team has no unfinished changes waiting to publish. Publishing can release other edits across the site.
4. In Wix Editor choose **Dev Mode → Turn on Dev Mode**. In Studio open **Code** and enable coding if prompted. Open **Code Files → Backend → http-functions.js**. Backend is where Wix stores code that runs on the site.
5. **Back up this shared file before editing.** Click inside the code. Press Ctrl+A, then Ctrl+C (on Mac use Command instead of Ctrl). Click in a **new blank document on your computer** and paste. Save it as **Wix-before-Rush.txt** with today's date. Verify the first and last lines match Wix. Return to Wix and click once to clear the selection.

**Stop** if the shared file is missing, empty or already mentions `taiyakiRush` or `handleRush`. Confirm the site and installation with the person who set up Hop before going further.

## 2. Create a separate place for Rush scores

1. Open **CMS → Create Collection → Start from scratch**. A collection is a table of scores. Choose **Multiple items**. Enter **TaiyakiRushScores** for both the name and collection ID. Check the capitals. If it already exists, stop and confirm what it contains.
2. Under **Permissions & privacy** choose advanced permissions. Allow **only admins** to view, add, update or delete items. Leave visitors and members unchecked. Save. The supplied code handles the public scoreboard.
3. In **Manage Fields → Add Field**, add these three fields one at a time. The field key (sometimes called field ID) is the spelling the game uses. **Edit the suggested key** to match the middle column before saving each field.

| Display name | Field key | Type |
| --- | --- | --- |
| Initials | name | Text |
| Points | score | Number |
| Hidden | hidden | Boolean |

Keep the built-in ID and created date. Leave Title optional. No dataset or data hook is needed. Use the **Live** collection for published checks if Sandbox is enabled. Start empty. The backend sets hidden to false for new scores.

## 3. Add the new Rush file

For the next steps, open downloaded files in a plain text editor like Notepad or TextEdit. Right-click → **Open With** to avoid running the game. On Mac, set TextEdit to display HTML files as HTML code. Copy from your computer and paste into Wix.

1. Choose **Backend → + → JavaScript file**. Create a regular file named **taiyakiRush.js**. If Wix adds .js for you, type only **taiyakiRush**. Do not choose a web module.
2. Check the tab says **taiyakiRush.js**. Replace only the sample text in this **new** file with the entire contents of [wix/backend/taiyakiRush.js](wix/backend/taiyakiRush.js).
3. Confirm you see `const writesEnabled = false;` near the top. Leave it alone so no one can save to Rush during the first test. Save without publishing.

## 4. Add six lines below the existing Hop code

1. On your computer open [wix/append-routes.txt](wix/append-routes.txt). Copy all six lines, including the BEGIN and END lines.
2. In Wix reopen **Backend → http-functions.js**. Scroll to the very bottom. Click **after the very last character**. Check that no text is highlighted. Press Enter twice.
3. Paste once. The end of the file should look like this, with all the original code still above it.

```js
// BEGIN Taiyaki Rush
import { handleRush } from 'backend/taiyakiRush';
export function get_taiyakiRush(request) { return handleRush(request, 'GET'); }
export function options_taiyakiRush(request) { return handleRush(request, 'OPTIONS'); }
export function post_taiyakiRush(request) { return handleRush(request, 'POST'); }
// END Taiyaki Rush
```

4. Before saving, scroll back up. Compare the original beginning and ending with your backup. Check that Hop’s `get_taiyaki(` and `post_taiyaki(` are still present, and that **BEGIN Taiyaki Rush** appears only once. Save only if the checks pass and Wix shows no errors.

> **If the old code disappears**, immediately press Ctrl+Z (Mac Command+Z) in Wix to undo the paste. Do not publish. If the original text does not return, keep the backup and ask the site developer for help. Never paste the backup over a newer shared file.

## 5. Put the game on a new page

1. From **Pages & Menu**, add a **blank page** called **Taiyaki Rush**. Hide it from the menu during testing. Anyone with its URL can still visit. Check the page name before adding anything.
2. Choose **Add Elements → Embed Code → Embed HTML**. Click the new box → **Enter Code → Code**.
3. Open **dist/taiyaki-rush-wix.html** from the extracted folder in your text editor. The first line should say `<!doctype html>`. Copy everything, including the long lines of artwork and music, into the new box. Click **Update**. Use the file with **-wix** in its name. The GitHub Pages demo and the other HTML file only save scores locally.
4. Fit the box to the page. Try 960 × 640 on desktop and 360 × 600 on mobile. Check that all buttons are visible in both layouts.
5. **Before publishing**, check the original Hop page is untouched, the six lines are below the original code, and saves are still disabled in **taiyakiRush.js**. Save and publish. Use the published pages for testing. Preview alone does not activate the new connection.

## 6. Test both games before accepting scores

1. Open the published Rush page in a fresh tab. Look for **Global Top 10 · Read only**. Click the trophy. You should see an empty global board.
2. Reload the published Hop page. Check the trophy still opens and the previous scores are there. New legitimate scores may have appeared.
3. **If either check fails, leave Rush saves off.** If Hop is affected, follow the recovery steps below. If only Rush fails, see troubleshooting.

## 7. Enable Rush scores and launch

1. In Wix open **Backend → taiyakiRush.js**. Check the tab name again. Never change this setting in **http-functions.js**.
2. Find `const writesEnabled = false;` near the top. Replace just the word **false** with **true**. The line should now read `const writesEnabled = true;`. Save, publish and reload Rush. The read-only message should disappear.
3. Finish a two-minute round with points. Enter **TST** and click **Save Score**. Check the highlighted score appears on another device and in **CMS → TaiyakiRushScores → Live**. Confirm that exact test entry did not appear in Hop.
4. In **TaiyakiRushScores**, check **Hidden** on the test row and save. Reload Rush and check the test score disappeared. Use the same checkbox to moderate future entries. Uncheck it to restore a score.
5. Check the mobile controls, audio and trophy. Once both games pass, add the new page to the arcade menu and publish.

## Recovery

- **Pause Rush saves** by changing true back to false only in **taiyakiRush.js**. Save and publish.
- **If Hop stops working after publication**, open **http-functions.js**. Remove only the six lines from **// BEGIN Taiyaki Rush** through **// END Taiyaki Rush**, including both markers. If you cannot identify both markers or the original code is missing, stop and ask the developer to compare your backup. Otherwise save, publish and test Hop again. Rush will still play without its global board.
- To retire Rush, disconnect the six lines first, then remove only the Rush page and **taiyakiRush.js**. Keep the scores collection for recovery. Never delete **http-functions.js** or **data.js**.

## Troubleshooting for the site developer

If the board says **Local Top 10**, repeat step 5 with the Wix HTML. If it says **offline**, pass the following checks to the site developer. Keep the Rush collection private.

The [Wix HTTP functions](https://dev.wix.com/docs/velo/velo-only-apis/wix-http-functions/introduction) address is `https://localkonbini.wixsite.com/localkonbini/_functions/taiyakiRush`. When testing saves, expect OPTIONS 204 and POST 200.

1. If Rush says offline, open browser developer tools → **Network**, reload, filter for **taiyakiRush**, and select the GET. Expect HTTP 200 with game equal to taiyaki-rush, writesEnabled false and rows empty. Opening the endpoint directly lacks the embed origin and can return 403.
2. For a 403 or CORS error inspect **Request Headers → Origin** on that published embed request. The expected origin is **https://localkonbini-wixsite-com.filesusr.com**. If Wix uses another host, verify it belongs to your published Rush embed. Set only **gameOrigin** in taiyakiRush.js to that exact HTTPS origin without a path or trailing slash. Never allow a wildcard or null. Republish and repeat both checks.
3. For 404 check route spelling, site address and publication. For 503 check collection ID, field keys, Wix logs and quotas. If no request appears, check the pasted HTML and browser console. For another domain or a duplicate site, change the single rushURL in the HTML text to the new published site's /_functions/taiyakiRush endpoint before pasting, then repeat the origin check. Never point a test site at the production board.

## Score rules and storage

- All A–Z triples are allowed. Moderate by setting **Hidden** to true and saving. Set it back to false to restore. Reload the game to refresh. Keep hidden rows so a repeated submission cannot restore them. The backend uses a unique run ID and [Wix insert](https://dev.wix.com/docs/velo/apis/wix-data/insert).
- Scores sort highest first, then earliest saved, then ID. A tie with tenth place cannot displace it. The server rechecks rank at save time. Results may change before a player finishes entering initials.
- If the board is unavailable at round end, play continues without initials. Failed save attempts can retry from the same browser for 20 minutes while a menu is open. Blocked storage limits retries to the current page. There is no migration from Hop or the offline board.
- The endpoint is public. Origin checks and score validation cannot prove a real playthrough. Monitor abuse and shared site quotas. Older qualifying scores remain in CMS. Export and archive surplus rows as needed, keeping the visible leaders and recent hidden rows.
