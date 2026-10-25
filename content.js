// A cache to avoid re-translating the same text
const translationCache = new Map();
// A set to keep track of nodes that have been or are being translated/converted
const processedNodes = new WeakSet();

let exchangeRates = null;

async function getRates() {
    if (exchangeRates) return exchangeRates;
    try {
        const response = await chrome.runtime.sendMessage({ action: 'getExchangeRates' });
        exchangeRates = response.rates;
        return exchangeRates;
    } catch (error) {
        console.error('Error getting rates:', error);
        return null;
    }
}

async function translateText(text) {
    if (!text || !text.trim()) {
        return text;
    }
    if (translationCache.has(text)) {
        return translationCache.get(text);
    }

    try {
        const response = await chrome.runtime.sendMessage({
            action: 'translate',
            text: text
        });

        const translatedText = response.translatedText;
        translationCache.set(text, translatedText);
        return translatedText;
    } catch (error) {
        console.error('Content Script Translation Error:', error);
        return text;
    }
}

function formatPrice(number, currency) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
    }).format(number);
}

function parseTRYPrice(text) {
    // Matches "1.234,56 TL", "1234,56 TL", "₺1.234,56", "1.234 TL" etc.
    // Trendyol uses . for thousands and , for decimals
    const cleanText = text.replace('TL', '').replace('₺', '').trim();
    const normalized = cleanText.replace(/\./g, '').replace(',', '.');
    const price = parseFloat(normalized);
    return isNaN(price) ? null : price;
}

async function processPriceConversion(node) {
    const text = node.textContent.trim();
    if (text.includes('TL') || text.includes('₺')) {
        const tryPrice = parseTRYPrice(text);
        if (tryPrice !== null) {
            const rates = await getRates();
            if (rates) {
                const usdPrice = tryPrice * rates.USD;
                const gelPrice = tryPrice * rates.GEL;

                const usdFormatted = formatPrice(usdPrice, 'USD');
                const gelFormatted = formatPrice(gelPrice, 'GEL');

                return ` (${usdFormatted} / ${gelFormatted})`;
            }
        }
    }
    return '';
}

function isTranslatable(node) {
    if (node.nodeType !== Node.TEXT_NODE) {
        return false;
    }
    const parentTag = node.parentElement?.tagName;
    if (parentTag === 'SCRIPT' || parentTag === 'STYLE' || parentTag === 'INPUT' || parentTag === 'TEXTAREA') {
        return false;
    }
    if (!node.textContent.trim()) {
        return false;
    }
    if (processedNodes.has(node)) {
        return false;
    }
    return true;
}

async function translateNode(node) {
    if (!isTranslatable(node)) {
        return;
    }

    processedNodes.add(node);
    const originalText = node.textContent;

    // 1. Process Price Conversion
    const conversionText = await processPriceConversion(node);

    // 2. Process Translation
    const translatedText = await translateText(originalText);

    // Check if the node is still in the document before replacing text
    if (document.body.contains(node)) {
        node.textContent = translatedText + conversionText;
    }
}

// Function to walk the DOM and translate nodes
function walkAndTranslate(rootNode) {
    const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while (node = walker.nextNode()) {
        translateNode(node);
    }
}

// --- Main Execution ---

function startTranslation() {
    walkAndTranslate(document.body);

    const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach(node => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        walkAndTranslate(node);
                    }
                    else {
                        translateNode(node);
                    }
                });
            }
        }
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true,
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startTranslation);
} else {
    startTranslation();
}

