/**
 * Report form (Airtable) configuration.
 *
 * Reports are collected with an embedded Airtable form, so no backend or API key
 * is needed. Create a form in your Airtable base ("Share form" → "Embed this form"),
 * copy the shared form URL (https://airtable.com/embed/appXXXX/shrXXXX) and set it
 * as VITE_AIRTABLE_FORM_URL in the project environment.
 */
export const REPORT_FORM_URL: string =
  (import.meta.env["VITE_AIRTABLE_FORM_URL"] as string | undefined) ?? "";
