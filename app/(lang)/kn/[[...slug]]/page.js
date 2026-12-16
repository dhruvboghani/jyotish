import { makePageHandlers } from '../../../../lib/next-shell.js';

export const revalidate = 14400;

const { generateMetadata, DynamicPage } = makePageHandlers('kn');
export { generateMetadata };
export default DynamicPage;
