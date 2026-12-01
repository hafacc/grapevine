<script lang="ts">
  import DocPage, { h2, link, p } from "../../lib/components/doc-page.svelte";
  import PageHead from "../../lib/components/page-head.svelte";
  import { CONTACT_EMAIL, ISSUES_URL, REPO_URL } from "../../lib/utils/contact";
</script>

<PageHead
  path="/support/"
  title="support — grapevine"
  description="Report a bug, ask a question, or reach grapevine privately."
/>

<DocPage title="support" route="/support/">
  <h2 class={h2}>bugs and questions</h2>
  <p class={p}>
    <a class={link} href={ISSUES_URL}>Open a GitHub issue</a>. Say what you did,
    what you expected, and what happened instead, and which browser and device
    you used.
  </p>
  <p class={p}>
    Issues are public. Leave out your email address and anything else private.
  </p>

  <h2 class={h2}>anything private</h2>
  <p class={p}>
    Email
    <a class={link} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. If
    it's about your account, write from the address you sign in with.
  </p>

  <h2 class={h2}>source</h2>
  <p class={p}>
    grapevine is open source. Read the code, or suggest a change, on
    <a class={link} href={REPO_URL}>GitHub</a>.
  </p>
</DocPage>
