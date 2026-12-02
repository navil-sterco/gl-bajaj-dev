import { apiFetch } from "@/src/lib/api";
import ComingSoon from "@/src/components/common/comingSoon/ComingSoon";
import ReactParserDynamic from "@/src/components/common/reactParser/ReactParserDynamic";
import { getPageSEO } from "@/src/lib/seo";
import PageHeader from "@/src/components/layout/header/PageHeader";
import { notFound } from "next/navigation";
import { buildGlobalSchema } from "@/src/lib/schema/globalSchema";
import { BASE_URL } from "@/src/config/config";
import PlacementClient from "@/src/components/parser/PlacementClient";
import type { PlacementApiResponse } from "@/src/types/placement";

export async function generateMetadata() {
  return await getPageSEO(`placements/placement-record`);
}

export default async function PlacementRecordPage({
  searchParams
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const [{data, error}, seoData, {data:placementData, error:placementError}] = await Promise.all([
    apiFetch(`cms/placement-record`),
    getPageSEO(`placements/placement-record`),
    apiFetch("placement"),
  ]);

  const placementResponse = placementData as PlacementApiResponse | null;

  if (error || !data?.status || placementError || !placementResponse?.status) {
    notFound();
  }

  const currentSlug = `placements/placement-record`;
  
  const pageData = data?.data;
  const expectedPath = pageData?.full_url.replace(/^\/+|\/+$/g, "");
  if(expectedPath !== currentSlug){
    notFound();
  }

  const batch_groups = placementResponse.placement;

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
      {data?.data?.sections?.length == 0 ? <ComingSoon /> : (
        <section className="placement_main">
          <div className="container25">
              <ReactParserDynamic html={combinedHtml} searchParams={resolvedSearchParams}  pageName={seoData.title}/>
              <PlacementClient batchGroups={batch_groups} pageName={seoData.title} />
          </div>
      </section>
      )}
    </>
  );
}
