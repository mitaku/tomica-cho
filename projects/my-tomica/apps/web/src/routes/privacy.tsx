import { Shield } from "lucide-react";
import MarkdownPage from "@/components/markdown-page";
import type { Route } from "./+types/privacy";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "プライバシーポリシー | トミカ帳" },
    { name: "description", content: "トミカ帳のプライバシーポリシー" },
  ];
}

export default function Privacy() {
  return (
    <MarkdownPage
      icon={Shield}
      markdownUrl="/legal/privacy.md"
      title="プライバシーポリシー"
    />
  );
}
