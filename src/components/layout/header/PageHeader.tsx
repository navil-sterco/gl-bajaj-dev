 "use client";

import { useEffect, useState } from "react";
import NavLinks from './NavLinks';
import { buildBreadcrumbs, type CustomTabs } from '@/src/lib/buildBreadcrumbs';
import TruncatedBreadcrumbs from './TruncatedBreadcrumbs';

interface PageHeaderTab {
  slug: string;
  title: string;
}

interface PageHeaderData {
  tab_title?: string;
  page_title?: string;
  active_tab_slug?: string;
  tabs?: PageHeaderTab[];
  parent_menus?: Array<{ title: string; url?: string; slug?: string }>;
  [key: string]: unknown;
}

export default function PageHeader({
  data,
  pathname,
  currentPageTitle,
  parentSlug,
  customTabs,
}: {
  data: PageHeaderData;
  slug: string;
  pathname: string;
  currentPageTitle?: string;
  parentSlug?: string;
  customTabs?: CustomTabs;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const activeSlug = data?.active_tab_slug ?? "";
  const breadcrumbs = buildBreadcrumbs(data, pathname, currentPageTitle, parentSlug, customTabs);

  const totalLength = currentPageTitle ? breadcrumbs?.length - 1 : breadcrumbs?.length - 2;

  const cleanBreadcrumbs = (breadcrumbs ?? []).filter(Boolean);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <div className="about_menu_bar">
        <div className="about_top">
          <div className="container-fluid">
              <div className="about_breadcrumb">
                <div>
                  <p className="about_glbim_p">{data?.tab_title || data?.page_title}</p>
                </div>

                <TruncatedBreadcrumbs breadcrumbs={cleanBreadcrumbs} totalLength={totalLength} />
                {data?.tabs && (
                  <button
                    type="button"
                    className={`mobile_page_menu_toggle ${mobileMenuOpen ? "active" : ""}`}
                    aria-label={mobileMenuOpen ? "Close department menu" : "Open department menu"}
                    aria-expanded={mobileMenuOpen}
                    onClick={() => setMobileMenuOpen((open) => !open)}
                  >
                    <span />
                    <span />
                    <span />
                  </button>
                )}
              </div>
          </div>
        </div>

        {data?.tabs && (
          <div className={`bottom_menus ${mobileMenuOpen ? "mobile_menu_open" : ""}`}>
            <div className="container-fluid">
              <NavLinks
                tabs={data.tabs}
                parentSlug={parentSlug}
                activeSlug={activeSlug}
                onMobileLinkClick={() => setMobileMenuOpen(false)}
                // tabTitle={data?.tab_title || data?.page_title}
                pathname={pathname}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}