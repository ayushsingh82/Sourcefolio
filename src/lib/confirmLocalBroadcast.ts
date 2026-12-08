import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

// Basket text is passed as data to the desktop dialog, never as executable script.
const macDialog = `on run argv
  activate
  try
    set answer to display dialog (item 1 of argv) with title "Sourcefolio" buttons {"Cancel", "Confirm and send"} default button "Cancel" cancel button "Cancel" giving up after 90
    if gave up of answer then return "cancel"
    return button returned of answer
  on error number -128
    return "cancel"
  end try
end run`;

export async function confirmLocalBroadcast(message: string) {
  const options = { timeout: 95_000 };
  if (process.platform === "darwin") {
    const { stdout } = await run("osascript", ["-e", macDialog, "--", message], options);
    return stdout.trim() === "Confirm and send";
  }
  if (process.platform === "win32") {
    const script = `$answer = (New-Object -ComObject WScript.Shell).Popup($env:SOURCEFOLIO_DIALOG,90,'Sourcefolio',292); Write-Output $answer`;
    const { stdout } = await run("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], {
      ...options, env: { ...process.env, SOURCEFOLIO_DIALOG: message },
    });
    return stdout.trim() === "6"; // Yes; No is the default.
  }
  try {
    await run("zenity", ["--question", "--no-markup", "--default-cancel", "--timeout=90", "--title=Sourcefolio",
      "--ok-label=Confirm and send", "--cancel-label=Cancel", `--text=${message}`], options);
    return true;
  } catch (error) {
    if ([1, 5].includes((error as { code?: number }).code ?? 0)) return false;
    throw error;
  }
}
