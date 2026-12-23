import LogoImage from "../components/shared/LogoImage";

export default function Favicon({ domain }: { domain: string; alt: string }) {
  try {
    const parsed = new URL(domain);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    const name = parsed.hostname.replace(/^www\./, "").split(".")[0];
    return <LogoImage key={parsed.hostname} name={name}
      src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=32`} size={18} />;
  } catch { return null; }
}
