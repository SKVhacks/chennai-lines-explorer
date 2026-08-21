/**
 * Report form (Google Forms) configuration.
 *
 * Reports are collected with a public Google Form, so no backend or API key is
 * needed. Create the form, use "Send" → link, and paste the resulting
 * https://docs.google.com/forms/d/e/.../viewform URL here (or set
 * VITE_GOOGLE_FORM_URL in the project environment).
 */
export const REPORT_FORM_URL: string =
  (import.meta.env["VITE_GOOGLE_FORM_URL"] as string | undefined) ?? "";
