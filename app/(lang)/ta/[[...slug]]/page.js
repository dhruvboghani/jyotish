import { makePageHandlers } from '../../../../lib/next-shell.js';

export const revalidate = 14400;

const { generateMetadata, DynamicPage } = makePageHandlers('ta');
export { generateMetadata };
export default DynamicPage;
