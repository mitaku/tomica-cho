import { FileText } from "lucide-react";
import MarkdownPage from "@/components/markdown-page";
import type { Route } from "./+types/terms";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "利用規約 | トミカ帳" },
    { name: "description", content: "トミカ帳サービスの利用規約" },
  ];
}

export default function Terms() {
  return (
    <MarkdownPage
      icon={FileText}
      markdownUrl="/legal/terms.md"
      title="利用規約"
    />
  );
}
