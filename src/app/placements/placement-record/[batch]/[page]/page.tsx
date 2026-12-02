import { apiFetch } from "@/src/lib/api";
import { getPageSEO } from "@/src/lib/seo";
import PageHeader from "@/src/components/layout/header/PageHeader";
import { notFound } from "next/navigation";
import { buildGlobalSchema } from "@/src/lib/schema/globalSchema";
import { BASE_URL } from "@/src/config/config";
import PlacementClient from "@/src/components/parser/PlacementClient";
import ReactParserDynamic from "@/src/components/common/reactParser/ReactParserDynamic";
import type { PlacementApiResponse } from "@/src/types/placement";

export async function generateMetadata() {
  return await getPageSEO(`placements/placement-record`);
}

export default async function PlacementRecordPagination({
  params
}: {
  params: Promise<{ batch: string; page: string }>;
}) {
  const { batch, page } = await params;
  const pageNumber = Number(page);

  if (!/^\d+$/.test(batch) || !Number.isSafeInteger(pageNumber) || pageNumber < 1) {
    notFound();
  }

  const [{ data, error }, seoData, { data: placementData, error: placementError }] = await Promise.all([
    apiFetch(`cms/placement-record`),
    getPageSEO(`placements/placement-record`),
    apiFetch(`placement?page_${batch}=${pageNumber}`),
  ]);

  const placementResponse = placementData as PlacementApiResponse | null;

  if (error || !data?.status || placementError || !placementResponse?.status) {
    notFound();
  }

  const pageData = data?.data;
  const batchGroups = placementResponse.placement;
  const activeGroup = batchGroups.find(
    (group) => String(group.batch) === batch
  );

  if (
    !activeGroup ||
    Number(activeGroup?.pagination?.current_page) !== pageNumber
  ) {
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

  const globalSchema = buildGlobalSchema(globalSchemaArgs);
  const combinedHtml = Object.values(data?.data?.sections ?? {}).join("");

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
      <section className="placement_main">
        <div className="container25">
          <ReactParserDynamic html={combinedHtml} pageName={seoData.title} />
          <PlacementClient
            batchGroups={batchGroups}
            initialBatch={batch}
            pageName={seoData.title}
          />
        </div>
      </section>
    </>
  );
}
