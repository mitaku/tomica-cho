import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface MarkdownPageProps {
  title: string;
  icon?: LucideIcon;
  iconColor?: string;
  markdownUrl: string;
}

export default function MarkdownPage({
  title,
  icon: Icon,
  iconColor,
  markdownUrl,
}: MarkdownPageProps) {
  const [content, setContent] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(markdownUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load: ${res.statusText}`);
        return res.text();
      })
      .then(setContent)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [markdownUrl]);

  if (loading) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <Card>
          <CardContent className="py-12 text-center">
            <div className="animate-pulse">
              <div className="mx-auto mb-4 h-8 w-1/4 rounded bg-gray-200" />
              <div className="space-y-2">
                <div className="mx-auto h-4 w-3/4 rounded bg-gray-200" />
                <div className="mx-auto h-4 w-2/3 rounded bg-gray-200" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-destructive">エラー: {error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {Icon && <Icon className={`h-5 w-5 ${iconColor || ""}`} />}
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm dark:prose-invert max-w-none">
          <ReactMarkdown
            components={{
              h1: ({ children }) => (
                <h1 className="mt-6 mb-4 font-bold text-2xl first:mt-0">
                  {children}
                </h1>
              ),
              h2: ({ children }) => (
                <h2 className="mt-6 mb-3 font-semibold text-xl">{children}</h2>
              ),
              h3: ({ children }) => (
                <h3 className="mt-4 mb-2 font-semibold text-lg">{children}</h3>
              ),
              p: ({ children }) => (
                <p className="mb-4 text-muted-foreground">{children}</p>
              ),
              ul: ({ children }) => (
                <ul className="mb-4 list-disc space-y-2 pl-6 text-muted-foreground">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="mb-4 list-decimal space-y-2 pl-6 text-muted-foreground">
                  {children}
                </ol>
              ),
              li: ({ children }) => (
                <li className="text-muted-foreground">{children}</li>
              ),
              a: ({ href, children }) => (
                <a
                  className="text-primary hover:underline"
                  href={href}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {children}
                </a>
              ),
              hr: () => <hr className="my-8 border-t" />,
              blockquote: ({ children }) => (
                <blockquote className="my-4 border-primary/30 border-l-4 pl-4 italic">
                  {children}
                </blockquote>
              ),
            }}
            remarkPlugins={[remarkGfm]}
          >
            {content}
          </ReactMarkdown>
        </CardContent>
      </Card>
    </div>
  );
}
