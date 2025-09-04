import { AlertTriangle } from "lucide-react";
import MarkdownPage from "@/components/markdown-page";
import type { Route } from "./+types/disclaimer";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "免責事項 | トミカ帳" },
    { name: "description", content: "トミカ帳サービスの免責事項" },
  ];
}

export default function Disclaimer() {
  return (
    <MarkdownPage
      icon={AlertTriangle}
      iconColor="text-yellow-600"
      markdownUrl="/legal/disclaimer.md"
      title="免責事項"
    />
  );
}
