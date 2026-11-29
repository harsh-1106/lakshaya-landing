import { SiteApp } from '../site/SiteApp';

// Renders the site's own "page not found" screen. SiteApp also forwards old
// lakshayaschool.com *.aspx links to their new pages from here.
export default function NotFound() {
  return <SiteApp />;
}
