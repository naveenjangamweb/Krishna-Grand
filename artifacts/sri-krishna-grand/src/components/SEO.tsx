import { useEffect } from "react";

export function SEO({
  title,
  description = "Sri Krishna Grand - Authentic Taste, Memorable Moments. Premium South Indian luxury dining destination in Gadwal.",
}: {
  title: string;
  description?: string;
}) {
  useEffect(() => {
    document.title = `${title} | Sri Krishna Grand`;
    
    // Update meta description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.setAttribute("name", "description");
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute("content", description);
  }, [title, description]);

  return null;
}
