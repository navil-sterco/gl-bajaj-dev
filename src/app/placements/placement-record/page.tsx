import { apiFetch } from "@/src/lib/api";
import ComingSoon from "@/src/components/common/comingSoon/ComingSoon";
import ReactParserDynamic from "@/src/components/common/reactParser/ReactParserDynamic";
import { getPageSEO } from "@/src/lib/seo";
import PageHeader from "@/src/components/layout/header/PageHeader";
import { notFound } from "next/navigation";
import { buildGlobalSchema } from "@/src/lib/schema/globalSchema";
import { BASE_URL } from "@/src/config/config";

export async function generateMetadata() {
  return await getPageSEO(`placements/placement-record`);
}

export default async function DynamicSlugPage({
  searchParams
}: {
  searchParams?:any
}) {
  const resolvedSearchParams = await searchParams;
  const [{data, error}, seoData, infoRes] = await Promise.all([
    apiFetch(`cms/placement-record`),
    getPageSEO(`placements/placement-record`),
    apiFetch("info"),
  ]);

  if (error || !data?.status) {
    notFound();
  }

  const currentSlug = `placements/placement-record`;
  
  const pageData = data?.data;
  const expectedPath = pageData?.full_url.replace(/^\/+|\/+$/g, "");
  if(expectedPath !== currentSlug){
    notFound();
  }

  const globalSchemaArgs = {
    canonicalUrl:seoData?.alternates?.canonical || BASE_URL || '',
    pageTitle:seoData?.title || '',
    metaDescription:seoData?.description || '',
    primaryImageUrl:"",
    datePublishedIso:pageData?.created_at || '',
    dateModifiedIso:pageData?.updated_at || '',
    languageTag:'en-IN',
    currentPageName:pageData?.page_title || '',
    currentPageSlug:`${BASE_URL}placements/placement-record`,
    parentMenus: [
      {
        title: "Placements",
        url: `${BASE_URL}placements`,
      },
    ],
  };

  const combinedHtml = Object.values(data?.data?.sections ?? {}).join("");

  const globalSchema = buildGlobalSchema(globalSchemaArgs);

  return (
    <>
      {seoData?.schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(seoData.schema),
          }}
        />
      )}
      
      {globalSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalSchema) }}
        />
      )}
      <PageHeader pathname={`/placements/placement-record`} data={data?.data} slug={'placement-record'} />
      {data?.data?.sections?.length == 0 ? <ComingSoon /> : <ReactParserDynamic html={combinedHtml} searchParams={resolvedSearchParams}  pageName={seoData.title}/>}
    </>
  );
}
