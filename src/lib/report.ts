/**
 * Report form (Airtable) configuration.
 *
 * Reports are collected with an embedded Airtable form, so no backend or API key
 * is needed. Create a form in your Airtable base ("Share form" → "Embed this form"),
 * copy the shared form URL (https://airtable.com/embed/appXXXX/shrXXXX) and set it
 * as VITE_AIRTABLE_FORM_URL in the project environment.
 */
export const REPORT_FORM_URL: string =
  "https://airtable.com/invite/l?inviteId=inv97GV6xyelTFtAV&inviteToken=d0f9947bd77fd2884b05a444f5e31eece03d8a3a28b4f46f087c65c234e512c0&utm_medium=email&utm_source=product_team&utm_content=transactional-alerts";
