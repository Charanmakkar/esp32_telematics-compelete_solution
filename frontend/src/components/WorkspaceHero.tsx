import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

const images = {
  board: "ota-bms-hero.webp",
  gateway: "esp32-gateway.webp",
  network: "can-harness.webp",
  scope: "signal-scope.webp",
};

interface WorkspaceHeroProps {
  title: string;
  description: ReactNode;
  icon: LucideIcon;
  art: keyof typeof images;
  children?: ReactNode;
}

export function WorkspaceHero({ title, description, icon: Icon, art, children }: WorkspaceHeroProps) {
  const style = { "--hero-image": `url("${import.meta.env.BASE_URL}media/${images[art]}")` } as CSSProperties;
  return (
    <header className="workspace-hero" style={style}>
      <div className="workspace-hero-copy">
        <Icon className="workspace-hero-icon" size={23} strokeWidth={1.7} aria-hidden="true" />
        <h1>{title}</h1>
        <p>{description}</p>
        {children && <div className="workspace-hero-actions">{children}</div>}
      </div>
    </header>
  );
}
