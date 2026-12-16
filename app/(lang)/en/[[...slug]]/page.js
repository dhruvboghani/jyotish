import { makePageHandlers } from '../../../../lib/next-shell.js';

export const revalidate = 14400;

const { generateMetadata, DynamicPage } = makePageHandlers('en');
export { generateMetadata };
export default DynamicPage;
