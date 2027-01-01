import { existsSync, readdirSync, writeFileSync } from 'node:fs';

const paths = ['videos', 'posters', 'images'].flatMap(dir => {
  const folder = 'public/' + dir;
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true })
    .filter(entry => entry.isFile() && !entry.name.startsWith('.'))
    .map(entry => '/' + dir + '/' + entry.name)
    .sort();
});
writeFileSync('src/data/media.json', JSON.stringify(paths, null, 2) + '\n');
