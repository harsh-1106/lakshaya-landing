// The Result portal and Admin console live in the lakshaya-school app (a separate deployment).
// Set NEXT_PUBLIC_PORTAL_URL to its address, e.g. https://portal.lakshayaschool.com/
export const PORTAL_URL = (process.env.NEXT_PUBLIC_PORTAL_URL || 'http://localhost:5174/').replace(/\/?$/, '/');

export const RESULTS_URL = `${PORTAL_URL}#results`;
export const ADMIN_URL = `${PORTAL_URL}#admin`;
