// アプリケーション初期化
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// クリック回数を追跡するオブジェクト（セッション中のみ）
let systemClickCounts = {};
let originalCardsVisible = true;

function initializeApp() {
    // 現在時刻の表示を開始
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
    
    // 検索機能の初期化
    initializeSearch();
    
    // アクセスボタンのクリックイベントを設定
    initializeAccessButtons();
    
    // システムクリック数の初期化
    initializeClickCounters();
}

// 現在時刻を更新する関数
function updateCurrentTime() {
    const now = new Date();
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        weekday: 'short'
    };
    
    const timeString = now.toLocaleString('ja-JP', options);
    const timeElement = document.getElementById('currentTime');
    if (timeElement) {
        timeElement.textContent = timeString;
    }
}

// 検索機能の初期化
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchButton');
    
    if (searchInput) {
        // リアルタイム検索 - inputイベントで即座に実行
        searchInput.addEventListener('input', function(e) {
            console.log('検索実行:', e.target.value); // デバッグ用
            performSearch(e.target.value);
        });
        
        // Enterキーでの検索
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                console.log('Enter押下で検索:', e.target.value); // デバッグ用
                performSearch(e.target.value);
            }
        });
    }
    
    if (searchButton) {
        searchButton.addEventListener('click', function(e) {
            e.preventDefault();
            const searchValue = searchInput ? searchInput.value : '';
            console.log('ボタンクリックで検索:', searchValue); // デバッグ用
            performSearch(searchValue);
        });
    }
}

// 検索を実行する関数（完全に書き直し）
function performSearch(query) {
    const searchTerm = query.toLowerCase().trim();
    console.log('検索処理開始:', searchTerm); // デバッグ用
    
    // まず検索結果なしメッセージを非表示にする
    hideNoResults();
    
    // すべてのカードとセクションを取得
    const allCards = document.querySelectorAll('.system-card');
    const allSections = document.querySelectorAll('.category-section');
    
    console.log('カード数:', allCards.length); // デバッグ用
    
    if (searchTerm === '') {
        // 検索クエリが空の場合、すべて表示
        allCards.forEach(card => {
            card.classList.remove('hidden');
            removeHighlights(card);
        });
        allSections.forEach(section => {
            section.classList.remove('hidden');
        });
        console.log('検索クリア - すべて表示'); // デバッグ用
        return;
    }
    
    let hasVisibleResults = false;
    const sectionsWithResults = new Set();
    
    // 各カードをチェック
    allCards.forEach(card => {
        const cardTitle = card.querySelector('.card-title')?.textContent?.toLowerCase() || '';
        const cardSubtitle = card.querySelector('.card-subtitle')?.textContent?.toLowerCase() || '';
        const cardDescription = card.querySelector('.card-description')?.textContent?.toLowerCase() || '';
        
        console.log('カードチェック:', cardTitle, cardSubtitle, cardDescription); // デバッグ用
        
        // 検索語が含まれるかチェック
        const matchesSearch = cardTitle.includes(searchTerm) || 
                             cardSubtitle.includes(searchTerm) || 
                             cardDescription.includes(searchTerm);
        
        if (matchesSearch) {
            card.classList.remove('hidden');
            highlightSearchTerm(card, searchTerm);
            hasVisibleResults = true;
            
            // このカードの属するセクションを記録
            const parentSection = card.closest('.category-section');
            if (parentSection) {
                sectionsWithResults.add(parentSection);
            }
            console.log('マッチ:', cardTitle); // デバッグ用
        } else {
            card.classList.add('hidden');
            removeHighlights(card);
        }
    });
    
    // セクションの表示/非表示を制御
    allSections.forEach(section => {
        if (sectionsWithResults.has(section)) {
            section.classList.remove('hidden');
        } else {
            section.classList.add('hidden');
        }
    });
    
    console.log('検索結果:', hasVisibleResults, '件数:', sectionsWithResults.size); // デバッグ用
    
    // 結果がない場合の処理
    if (!hasVisibleResults) {
        showNoResults();
    }
}

// 検索語をハイライトする関数
function highlightSearchTerm(card, searchTerm) {
    if (!searchTerm.trim()) return;
    
    const elementsToHighlight = [
        card.querySelector('.card-title'),
        card.querySelector('.card-subtitle'),
        card.querySelector('.card-description')
    ];
    
    elementsToHighlight.forEach(element => {
        if (element) {
            // 元のテキストを保存（一度だけ）
            if (!element.dataset.originalText) {
                element.dataset.originalText = element.textContent;
            }
            
            const originalText = element.dataset.originalText;
            const regex = new RegExp(`(${escapeRegExp(searchTerm)})`, 'gi');
            const highlightedText = originalText.replace(regex, '<span class="search-highlight">$1</span>');
            element.innerHTML = highlightedText;
        }
    });
}

// ハイライトを削除する関数
function removeHighlights(card) {
    const elementsToRestore = [
        card.querySelector('.card-title'),
        card.querySelector('.card-subtitle'),
        card.querySelector('.card-description')
    ];
    
    elementsToRestore.forEach(element => {
        if (element && element.dataset.originalText) {
            element.textContent = element.dataset.originalText;
            delete element.dataset.originalText;
        }
    });
}

// 正規表現エスケープ関数
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 検索結果なしメッセージを表示
function showNoResults() {
    const container = document.getElementById('systemsGrid');
    if (container && !document.getElementById('noResultsMessage')) {
        const noResultsDiv = document.createElement('div');
        noResultsDiv.id = 'noResultsMessage';
        noResultsDiv.className = 'no-results-message';
        noResultsDiv.style.cssText = `
            text-align: center; 
            padding: var(--space-32); 
            color: var(--color-text-secondary);
            background: var(--color-surface);
            border-radius: var(--radius-lg);
            margin: var(--space-16) 0;
        `;
        noResultsDiv.innerHTML = `
            <div style="font-size: 3rem; margin-bottom: var(--space-16);">🔍</div>
            <h3 style="margin-bottom: var(--space-8); color: var(--color-text);">検索結果が見つかりませんでした</h3>
            <p>別のキーワードで検索してみてください</p>
        `;
        container.appendChild(noResultsDiv);
    }
}

// 検索結果なしメッセージを非表示
function hideNoResults() {
    const noResultsMessage = document.getElementById('noResultsMessage');
    if (noResultsMessage) {
        noResultsMessage.remove();
    }
}

// アクセスボタンのクリックイベントを初期化
function initializeAccessButtons() {
    const accessButtons = document.querySelectorAll('.access-btn');
    
    accessButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            const systemName = this.getAttribute('data-system');
            if (systemName) {
                // クリックカウントを即座に増加
                incrementClickCount(systemName);
                console.log('アクセスボタンクリック:', systemName); // デバッグ用
            }
        });
    });
}

// クリック数を増加させる関数
function incrementClickCount(systemName) {
    if (!systemClickCounts[systemName]) {
        systemClickCounts[systemName] = 0;
    }
    
    systemClickCounts[systemName]++;
    console.log('クリック数更新:', systemName, systemClickCounts[systemName]); // デバッグ用
    
    // UIを更新
    updateClickCountDisplay(systemName);
    updateFrequentlyUsedHighlight();
}

// クリック数表示を更新
function updateClickCountDisplay(systemName) {
    // 同じシステム名を持つすべてのカードを更新
    const cards = document.querySelectorAll(`[data-system="${systemName}"]`);
    console.log('カウンター更新対象:', cards.length); // デバッグ用
    
    cards.forEach(card => {
        const counter = card.querySelector('.click-counter');
        if (counter) {
            const count = systemClickCounts[systemName] || 0;
            counter.textContent = `使用回数: ${count}`;
            counter.setAttribute('data-clicks', count);
        }
    });
}

// よく使用されるシステムのハイライトを更新
function updateFrequentlyUsedHighlight() {
    const cards = document.querySelectorAll('.system-card');
    
    // すべてのカードからfrequently-usedクラスを削除
    cards.forEach(card => {
        card.classList.remove('frequently-used');
    });
    
    // クリック数が3回以上のシステムにハイライトを追加
    Object.keys(systemClickCounts).forEach(systemName => {
        if (systemClickCounts[systemName] >= 3) {
            const matchingCards = document.querySelectorAll(`[data-system="${systemName}"]`);
            matchingCards.forEach(card => {
                card.classList.add('frequently-used');
            });
        }
    });
}

// クリックカウンターの初期化
function initializeClickCounters() {
    const systemCards = document.querySelectorAll('.system-card');
    
    systemCards.forEach(card => {
        const systemName = card.getAttribute('data-system');
        if (systemName && !systemClickCounts[systemName]) {
            systemClickCounts[systemName] = 0;
        }
    });
}

// デバッグ用：現在のクリック数を表示
function showClickStats() {
    console.log('現在のクリック数:', systemClickCounts);
}

// ページロード時のアニメーション
window.addEventListener('load', function() {
    const cards = document.querySelectorAll('.system-card');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
    });
});