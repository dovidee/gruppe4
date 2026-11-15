import { Footer, Header } from "@/components";
import { getDictionary } from "@/i18n/server";
import { getSiteSettings } from "@/sanity/content";

// The resonansIT header and footer around a page. Used by every page in (site)
// and by the 404 page; the presentation pages in (presentation) go without it.
export async function SiteShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const { locale, t } = await getDictionary();
  const settings = await getSiteSettings(locale);

  return (
    <>
      <Header nav={settings.nav} locale={locale} />
      <main id="innhold" tabIndex={-1}>
        {children}
      </main>
      <Footer
        groupName={settings.groupName}
        university={t.university}
        tagline={settings.responsePromise || t.footerTagline}
      />
    </>
  );
}
