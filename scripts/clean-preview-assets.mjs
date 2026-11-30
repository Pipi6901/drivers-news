// Runs automatically after `npm run build` (npm "postbuild").
// The sample photos in public/preview-photos/ exist only for the design preview.
// They must never be deployed with the real site.

import { rmSync } from 'node:fs';

rmSync('dist/preview-photos', { recursive: true, force: true });
console.log('postbuild: removed preview-only photos from dist/');
