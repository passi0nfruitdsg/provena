interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Renders Schema.org JSON-LD safely in Server Components with XSS `<` escaping.
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
