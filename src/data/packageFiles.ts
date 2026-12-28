import packageJsonRaw from '../../packages/luma-tour/package.json?raw';
import tsconfigBuildRaw from '../../packages/luma-tour/tsconfig.build.json?raw';
import buildMjsRaw from '../../packages/luma-tour/build.mjs?raw';
import readmeRaw from '../../packages/luma-tour/README.md?raw';
import licenseRaw from '../../packages/luma-tour/LICENSE?raw';
import indexTsRaw from '../../packages/luma-tour/src/index.ts?raw';
import typesTsRaw from '../../packages/luma-tour/src/types.ts?raw';
import themesTsRaw from '../../packages/luma-tour/src/themes.ts?raw';
import positionTsRaw from '../../packages/luma-tour/src/position.ts?raw';
import storageTsRaw from '../../packages/luma-tour/src/storage.ts?raw';
import stylesTsRaw from '../../packages/luma-tour/src/styles.ts?raw';
import stylesCssRaw from '../../packages/luma-tour/src/styles.css?raw';
import coreTsRaw from '../../packages/luma-tour/src/core.ts?raw';
import reactTsxRaw from '../../packages/luma-tour/src/react.tsx?raw';
import positionTestRaw from '../../packages/luma-tour/src/position.test.ts?raw';

export interface PackageFileItem {
  path: string;
  label: string;
  language: string;
  bytes: number;
  content: string;
}

const RAW_FILES: Array<{ path: string; language: string; content: string }> = [
  { path: 'luma-tour/package.json', language: 'json', content: packageJsonRaw },
  { path: 'luma-tour/README.md', language: 'markdown', content: readmeRaw },
  { path: 'luma-tour/build.mjs', language: 'javascript', content: buildMjsRaw },
  { path: 'luma-tour/tsconfig.build.json', language: 'json', content: tsconfigBuildRaw },
  { path: 'luma-tour/LICENSE', language: 'text', content: licenseRaw },
  { path: 'luma-tour/src/index.ts', language: 'typescript', content: indexTsRaw },
  { path: 'luma-tour/src/core.ts', language: 'typescript', content: coreTsRaw },
  { path: 'luma-tour/src/react.tsx', language: 'tsx', content: reactTsxRaw },
  { path: 'luma-tour/src/types.ts', language: 'typescript', content: typesTsRaw },
  { path: 'luma-tour/src/themes.ts', language: 'typescript', content: themesTsRaw },
  { path: 'luma-tour/src/position.ts', language: 'typescript', content: positionTsRaw },
  { path: 'luma-tour/src/storage.ts', language: 'typescript', content: storageTsRaw },
  { path: 'luma-tour/src/styles.ts', language: 'typescript', content: stylesTsRaw },
  { path: 'luma-tour/src/styles.css', language: 'css', content: stylesCssRaw },
  { path: 'luma-tour/src/position.test.ts', language: 'typescript', content: positionTestRaw },
];

export const PACKAGE_FILES: PackageFileItem[] = RAW_FILES.map((item) => ({
  ...item,
  label: item.path.replace(/^luma-tour\//, ''),
  bytes: new TextEncoder().encode(item.content).length,
}));
