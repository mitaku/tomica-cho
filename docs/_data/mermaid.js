// MermaidのCDNとスクリプト
export const script = `
<!-- Mermaid -->
<script type="module">
  import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs';
  
  // Mermaidの設定
  mermaid.initialize({ 
    startOnLoad: false,
    theme: 'default',
    themeVariables: {
      primaryColor: '#f8f9fa',
      primaryTextColor: '#333',
      primaryBorderColor: '#e9ecef',
      lineColor: '#5c7cfa',
      secondaryColor: '#e9ecef',
      tertiaryColor: '#fff'
    }
  });

  // ページ読み込み時にMermaidダイアグラムを処理
  document.addEventListener('DOMContentLoaded', async () => {
    // language-mermaidクラスを持つコードブロックを検索
    const codeBlocks = document.querySelectorAll('pre code.language-mermaid');
    
    for (let i = 0; i < codeBlocks.length; i++) {
      const codeBlock = codeBlocks[i];
      const pre = codeBlock.parentElement;
      
      // Mermaidコードを取得
      const mermaidCode = codeBlock.textContent;
      
      // 新しいdiv要素を作成
      const mermaidDiv = document.createElement('div');
      mermaidDiv.className = 'mermaid';
      mermaidDiv.textContent = mermaidCode;
      
      // preタグをdivに置き換え
      pre.parentNode.replaceChild(mermaidDiv, pre);
    }
    
    // Mermaidを実行
    await mermaid.run();
  });
</script>
`;