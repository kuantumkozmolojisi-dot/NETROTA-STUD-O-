import { readFileSync } from 'node:fs';

const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version?: string };
const releaseTag = process.env.RELEASE_TAG ?? process.env.GITHUB_REF_NAME ?? '';
const tagVersion = releaseTag.startsWith('v') ? releaseTag.slice(1) : releaseTag;

if (!releaseTag || !packageJson.version) {
  throw new Error('RELEASE_TAG/GITHUB_REF_NAME and package.json version are required.');
}

if (tagVersion !== packageJson.version) {
  throw new Error('Release tag v' + packageJson.version + ' ile eşleşmiyor: ' + releaseTag);
}

console.log('Release version verified: ' + packageJson.version);
