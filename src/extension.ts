import * as path from 'node:path';
import { spawn } from 'node:child_process';
import * as fs from 'node:fs/promises';
import * as vscode from 'vscode';

const GHOSTTY_PATH = '/Applications/Ghostty.app/Contents/MacOS/ghostty';

export function activate(context: vscode.ExtensionContext): void {
  const disposable = vscode.commands.registerCommand(
    'opencodeHere.openInGhostty',
    async (resource?: vscode.Uri) => {
      if (process.platform !== 'darwin') {
        void vscode.window.showWarningMessage('This command is only available on macOS.');
        return;
      }

      const targetDir = await resolveTargetDirectory(resource);

      if (!targetDir) {
        void vscode.window.showWarningMessage(
          'Unable to determine a folder. Right-click a file or folder in Explorer and try again.'
        );
        return;
      }

      try {
        await launchGhostty(targetDir);
      } catch {
        void vscode.window.showErrorMessage(
          `Failed to launch Ghostty at ${GHOSTTY_PATH}.`
        );
      }
    }
  );

  context.subscriptions.push(disposable);
}

export function deactivate(): void {
  // no-op
}

async function resolveTargetDirectory(resource?: vscode.Uri): Promise<string | undefined> {
  const candidate =
    (resource?.scheme === 'file' ? resource.fsPath : undefined) ??
    (vscode.window.activeTextEditor?.document.uri.scheme === 'file'
      ? vscode.window.activeTextEditor.document.uri.fsPath
      : undefined) ??
    vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;

  if (!candidate) {
    return undefined;
  }

  try {
    const stat = await fs.stat(candidate);
    return stat.isDirectory() ? candidate : path.dirname(candidate);
  } catch {
    return path.dirname(candidate);
  }
}

async function launchGhostty(targetDir: string): Promise<void> {
  await fs.access(GHOSTTY_PATH);

  await new Promise<void>((resolve, reject) => {
    const child = spawn(GHOSTTY_PATH, [`--working-directory=${targetDir}`, '-e', 'opencode'], {
      detached: true,
      stdio: 'ignore'
    });

    child.once('error', reject);
    child.unref();
    resolve();
  });
}
