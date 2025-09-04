import lume from "lume/mod.ts";
import nunjucks from "lume/plugins/nunjucks.ts";
import pagefind from "lume/plugins/pagefind.ts";
import code_highlight from "lume/plugins/code_highlight.ts";
import nav from "lume/plugins/nav.ts";
import metas from "lume/plugins/metas.ts";
import sitemap from "lume/plugins/sitemap.ts";
import date from "lume/plugins/date.ts";
import basePath from "lume/plugins/base_path.ts";

const site = lume({
  src: ".",
  dest: "_site",
  location: new URL("https://example.com/"), // TODO: 実際のURLに変更
  server: {
    port: 8080, // デフォルトポートを8080に設定
  },
});

// テンプレートエンジン
site.use(nunjucks());

// プラグイン設定
site.use(pagefind({
  binary: {
    extended: true, // 日本語・中国語サポートを有効化
  },
  ui: {
    containerId: "search",
    showImages: false,
    resetStyles: false,
  },
  indexing: {
    bundleDirectory: "pagefind",
    language: "ja", // 日本語としてインデックス
  },
}));

// その他のプラグイン
site.use(code_highlight());
site.use(nav());
site.use(metas());
site.use(sitemap());
site.use(date({
  locale: "ja"
}));

// 日本語設定
site.data("lang", "ja");
site.data("layout", "layout.njk");

// 静的ファイルのコピー
site.copy("styles");

// Markdown設定
site.hooks.addMarkdownItPlugin((md: any) => {
  // リンクを新しいタブで開く（外部リンクのみ）
  const defaultRender = md.renderer.rules.link_open || function(tokens: any, idx: any, options: any, env: any, self: any) {
    return self.renderToken(tokens, idx, options);
  };
  
  md.renderer.rules.link_open = function(tokens: any, idx: any, options: any, env: any, self: any) {
    const aIndex = tokens[idx].attrIndex('href');
    if (aIndex >= 0) {
      const href = tokens[idx].attrs[aIndex][1];
      if (href.startsWith('http://') || href.startsWith('https://')) {
        tokens[idx].attrPush(['target', '_blank']);
        tokens[idx].attrPush(['rel', 'noopener noreferrer']);
      }
    }
    return defaultRender(tokens, idx, options, env, self);
  };
});

export default site;