const translateAPI = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=tr&tl=en&dt=t&q=';
const exchangeRateAPI = 'https://open.er-api.com/v6/latest/TRY';

let cachedRates = null;
let lastFetchTime = 0;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

async function getExchangeRates() {
    const now = Date.now();
    if (cachedRates && (now - lastFetchTime < CACHE_DURATION)) {
        return cachedRates;
    }

    try {
        const response = await fetch(exchangeRateAPI);
        const data = await response.json();
        if (data && data.rates) {
            cachedRates = {
                USD: data.rates.USD,
                GEL: data.rates.GEL
            };
            lastFetchTime = now;
            return cachedRates;
        }
    } catch (error) {
        console.error('Error fetching exchange rates:', error);
    }
    return cachedRates; // Return stagnant cache if fetch fails
}

// Listen for messages from the content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'translate') {
        const textToTranslate = request.text;

        fetch(translateAPI + encodeURIComponent(textToTranslate))
            .then(response => response.json())
            .then(data => {
                const translatedText = data[0].map(item => item[0]).join('');
                sendResponse({ translatedText: translatedText });
            })
            .catch(error => {
                console.error('Background Fetch Error:', error);
                sendResponse({ translatedText: textToTranslate });
            });

        return true;
    }

    if (request.action === 'getExchangeRates') {
        getExchangeRates().then(rates => {
            sendResponse({ rates: rates });
        });
        return true;
    }
});

