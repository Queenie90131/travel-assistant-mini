import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export async function downloadMediaWithCurl(url, destination, execute = execFileAsync) {
  await execute('curl', [
    '-L',
    '--fail',
    '--max-time', '45',
    '-A', 'Mozilla/5.0 TravelAssistantMediaFetcher/1.0',
    '-e', new URL(url).origin,
    '-o', destination,
    url,
  ]);
}
