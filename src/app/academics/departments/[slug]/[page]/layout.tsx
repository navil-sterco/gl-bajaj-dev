import PageHeader from "@/src/components/layout/header/PageHeader";
import { apiFetch } from "@/src/lib/api";
import ComingSoon from "@/src/components/common/comingSoon/ComingSoon";
import "@/src/styles/inner.css";
import "@/src/styles/responsive1.css";
import "@/src/styles/responsive.css";
import "@/src/styles/program.css";
import "@/src/styles/parser.css";
import { notFound } from "next/navigation";

export default async function InnerPageLayout({children, params}:Readonly<{children:React.ReactNode, params:any}>){
    const {slug, page} = await params;
    
    const [{data, error}, homeResponse] = await Promise.all([
        apiFetch(`department/${slug}/${page}`),
        apiFetch(`department/${slug}/home`),
    ]);

    if(error) notFound();

    const pageData = data?.data;
    const fallbackTabs = homeResponse?.data?.data?.tabs;
    const tabs = Array.isArray(pageData?.tabs) && pageData.tabs.length > 0
        ? pageData.tabs
        : Array.isArray(fallbackTabs) && fallbackTabs.length > 0
            ? fallbackTabs
            : null;

    const headerData = {
        ...pageData,
        tabs,
        tab_title: pageData?.tab_title || homeResponse?.data?.data?.tab_title || pageData?.department_name,
        active_tab_slug: `${slug}/${page}`,
    };

    return(
        <div className="happenings_page">
            <PageHeader data={headerData} slug={slug} pathname={`academics/departments/${slug}/${page}`} parentSlug={'academics'} />
            {pageData?.cms?.length == 0 ? <ComingSoon /> : children}
        </div>
    )
}