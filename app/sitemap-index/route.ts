import {getSiteOrigin, getSitemapIds, toSitemapXml} from "@/utils/server-sitemap";

export async function GET(): Promise<Response> {
    const siteOrigin = getSiteOrigin();
    const sitemapLocations = (await getSitemapIds()).map((id) =>
        new URL(`/sitemap/${encodeURIComponent(id)}.xml`, siteOrigin).toString()
    );

    return new Response(toSitemapXml("sitemapindex", sitemapLocations), {
        headers: {"Content-Type": "application/xml; charset=utf-8"},
    });
}
