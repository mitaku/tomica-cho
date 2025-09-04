// Pagefind日本語UI設定
export const script = `
<script>
  window.addEventListener('DOMContentLoaded', () => {
    // Pagefind UIが読み込まれるのを待つ
    const checkInterval = setInterval(() => {
      const searchInput = document.querySelector('.pagefind-ui__search-input');
      const searchButton = document.querySelector('.pagefind-ui__search-button');
      
      if (searchInput && searchButton) {
        // プレースホルダーを日本語に
        searchInput.placeholder = '検索...';
        
        // 検索ボタンのaria-labelを日本語に
        searchButton.setAttribute('aria-label', '検索');
        
        // 結果表示エリアの監視
        const observer = new MutationObserver((mutations) => {
          // "N results"を"N件の結果"に置換
          document.querySelectorAll('.pagefind-ui__results-summary').forEach(el => {
            el.innerHTML = el.innerHTML.replace(/(\\d+) results?/g, '$1件の結果');
          });
          
          // "No results"を"結果が見つかりません"に置換
          document.querySelectorAll('.pagefind-ui__message').forEach(el => {
            if (el.textContent.includes('No results')) {
              el.textContent = '結果が見つかりません';
            }
          });
        });
        
        const resultsArea = document.querySelector('.pagefind-ui__results');
        if (resultsArea) {
          observer.observe(resultsArea, { childList: true, subtree: true });
        }
        
        clearInterval(checkInterval);
      }
    }, 100);
  });
</script>
`;