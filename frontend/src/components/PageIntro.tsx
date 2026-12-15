import { SearchX } from "lucide-react";
import React from "react";

export function PageIntro({ title, description, help, scope }: {
  title: string;
  description: string;
  help: string;
  scope: string;
}) {
  const tipText = [description, scope].filter(Boolean).join("\n\n");
  return <div className="pc-intro">
    <span className="praxis-title">
      <h1>{title}</h1>
      {tipText ? <praxis-tip label={title || help} text={tipText} /> : null}
    </span>
  </div>;
}

export function EmptyResults({ children }: { children: React.ReactNode }) {
  return <div className="pc-state pc-empty" role="status">
    <SearchX size={24} strokeWidth={1.6} aria-hidden="true" />
    <p>{children}</p>
  </div>;
}
