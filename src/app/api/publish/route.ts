import { NextRequest, NextResponse } from "next/server";
import { fetchGoldSpot } from "@/lib/gold";
import { fetchGoldImages } from "@/lib/wikimedia";
import { buildContent } from "@/lib/content";
import { createPost, uploadMedia } from "@/lib/wordpress";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const baseUrl = (body?.wpBaseUrl as string | undefined)?.trim() || process.env.WP_BASE_URL;
    const username = (body?.wpUsername as string | undefined)?.trim() || process.env.WP_USERNAME;
    const appPassword = (body?.wpAppPassword as string | undefined)?.trim() || process.env.WP_APP_PASSWORD;

    if (!baseUrl || !username || !appPassword) {
      return NextResponse.json({ error: "Missing WordPress credentials or base URL" }, { status: 400 });
    }

    // 1) Get rates
    const rates = await fetchGoldSpot();

    // 2) Get images
    const images = await fetchGoldImages();

    // 3) Upload images to WordPress, collect HTML blocks
    const uploaded = [] as { id: number; src: string; alt: string }[];
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      const alt = img.title.replace(/^File:/, "").replace(/_/g, " ");
      const filename = `gold-image-${i + 1}.${img.mime.includes("png") ? "png" : "jpg"}`;
      const media = await uploadMedia({ baseUrl, username, appPassword }, img.url, filename, alt, img.mime);
      uploaded.push({ id: media.id, src: media.source_url, alt });
    }

    const imageHtmlBlocks = uploaded.map((m) => `
      <figure>
        <img src="${m.src}" alt="${m.alt}" />
        <figcaption style="font-size:12px;color:#6b7280">${m.alt}</figcaption>
      </figure>
    `);

    // 4) Build content
    const { title, html } = buildContent(rates, imageHtmlBlocks);

    // 5) Create post with featured image
    const featuredId = uploaded[0]?.id;
    const post = await createPost({ baseUrl, username, appPassword }, title, html, featuredId);

    return NextResponse.json({ ok: true, postId: post.id, postUrl: post.link });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Unexpected error" }, { status: 500 });
  }
}
