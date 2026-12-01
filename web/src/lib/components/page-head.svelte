<script lang="ts">
  import {
    OG_IMAGE,
    type PublicPath,
    pageUrl,
    SITE_JSON_LD,
    SITE_NAME,
  } from "../utils/site";

  // A public page's title, description, canonical address and link-preview
  // tags, all in the exported HTML so a reader without JavaScript gets them.
  let {
    path,
    title,
    description,
  }: { path: PublicPath; title: string; description: string } = $props();

  const url = $derived(pageUrl(path));
  // The closing tag is split so it cannot end the component's own script.
  const jsonLd = `<script type="application/ld+json">${JSON.stringify(SITE_JSON_LD)}</${"script"}>`;
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={url} />
  <meta property="og:type" content="website" />
  <meta property="og:url" content={url} />
  <meta property="og:site_name" content={SITE_NAME} />
  <meta property="og:locale" content="en_US" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={OG_IMAGE.url} />
  <meta property="og:image:width" content={String(OG_IMAGE.width)} />
  <meta property="og:image:height" content={String(OG_IMAGE.height)} />
  <meta property="og:image:alt" content={OG_IMAGE.alt} />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={OG_IMAGE.url} />
  <meta name="twitter:image:alt" content={OG_IMAGE.alt} />
  {#if path === "/"}
    {@html jsonLd}
  {/if}
</svelte:head>
