import { Download, FileText } from "lucide-react";
import type { DownloadLink } from "../../content/sources";
export function DownloadButton({
  href,
  filename,
  children,
  primary = false,
}: {
  href: string;
  filename?: string;
  children: string;
  primary?: boolean;
}) {
  return (
    <a
      className={`download-button${primary ? " primary" : ""}`}
      href={href}
      download={filename ?? true}
    >
      <Download aria-hidden="true" />
      {children}
    </a>
  );
}

export function ResourceLink({ label, filename, href }: DownloadLink) {
  return (
    <a className="download-button" href={href} download={filename}>
      <FileText aria-hidden="true" />
      {label}
    </a>
  );
}
