import {getSitemapIds, getSitemapLocations, getSiteOrigin, toSitemapXml} from "@/utils/server-sitemap";

type SitemapRouteContext = {
    params: Promise<{slug: string[]}>;
};

export async function GET(_request: Request, {params}: SitemapRouteContext): Promise<Response> {
    const {slug} = await params;
    if (slug.length !== 1 || !slug[0].endsWith(".xml")) {
        return new Response("Not Found", {status: 404});
    }

    const id = slug[0].slice(0, -".xml".length);
    if (!(await getSitemapIds()).includes(id)) {
        return new Response("Not Found", {status: 404});
    }

    const siteOrigin = getSiteOrigin();
    const paths = await getSitemapLocations(id);
    const locations = paths.map((path) => new URL(path, siteOrigin).toString());

    return new Response(toSitemapXml("urlset", locations), {
        headers: {"Content-Type": "application/xml; charset=utf-8"},
    });
}
