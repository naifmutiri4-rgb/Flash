// Single entry to Agent-06's guard package.
import { hashFiles } from '../../fs-guards/theme-package.js';
export { hashFiles };
export async function loadGuards() {
  const [p, t, i] = await Promise.all([import('../../fs-guards/theme-package.js'), import('../../fs-guards/check-theme.js'), import('../../fs-guards/check-images.js')]);
  return { readThemeZip: p.readThemeZip, readThemeDir: p.readThemeDir, checkTheme: t.checkTheme, checkUpload: i.checkUpload };
}
