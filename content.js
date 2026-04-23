let blockedKeywords = ["chatgpt", "midjourney", "openai", "yapay zeka", "#ai", "prompt", "ai generated"];
let isExtensionActive = true;
let sessionLog = []; // In-memory session log - cleared on page reload

// Load settings and run
chrome.storage.local.get(['linkedin_ai_keywords', 'isExtensionActive'], function(result) {
  if (result.linkedin_ai_keywords && result.linkedin_ai_keywords.length > 0) {
    blockedKeywords = result.linkedin_ai_keywords;
  }
  if (result.isExtensionActive !== undefined) isExtensionActive = result.isExtensionActive;
  scanAndFilter();
});

// Listen for messages from popup (instant updates without storage polling)
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === 'setKeywords') {
    blockedKeywords = request.value;
    resetAndRescan();
    sendResponse({ ok: true });
  }
  if (request.action === 'setActive') {
    isExtensionActive = request.value;
    if (!isExtensionActive) {
      revealAll();
    } else {
      resetAndRescan();
    }
    sendResponse({ ok: true });
  }
  if (request.action === 'getSessionLog') {
    sendResponse({ log: sessionLog });
  }
  if (request.action === 'clearSessionLog') {
    sessionLog = [];
    sendResponse({ ok: true });
  }
  return true;
});

function revealAll() {
  document.querySelectorAll('[data-ai-hidden="true"]').forEach(el => {
    el.removeAttribute('style');
    el.removeAttribute('data-ai-hidden');
  });
  document.querySelectorAll('[data-ai-scanned="true"]').forEach(el => {
    el.removeAttribute('data-ai-scanned');
  });
}

function resetAndRescan() {
  revealAll();
  scanAndFilter();
}

// Check if text contains a blocked keyword (simple, reliable toLowerCase approach)
function containsKeyword(text) {
  const lowerText = text.toLowerCase();
  for (let kw of blockedKeywords) {
    kw = kw.trim().toLowerCase();
    if (!kw) continue;

    if (kw.startsWith('#')) {
      // Hashtag: exact match with word end
      if (lowerText.includes(kw)) return kw;
    } else {
      // Word match: keyword must not be surrounded by letters
      // e.g. "claude" should match "Claude," or "CLAUDE!" but not "claudette"
      const idx = lowerText.indexOf(kw);
      if (idx === -1) continue;

      // Check every occurrence
      let pos = 0;
      while (pos < lowerText.length) {
        const found = lowerText.indexOf(kw, pos);
        if (found === -1) break;

        const before = found === 0 ? '' : lowerText[found - 1];
        const after = found + kw.length >= lowerText.length ? '' : lowerText[found + kw.length];

        const isLetterOrDigit = c => /[a-z0-9çğışöüi̇]/i.test(c);

        if (!isLetterOrDigit(before) && !isLetterOrDigit(after)) {
          return kw;
        }
        pos = found + 1;
      }
    }
  }
  return null;
}

// Find the post card wrapping a text box
function getPostCard(textBox) {
  // New LinkedIn UI: every post has a div with a direct <h2> child ("Faaliyet akışı gönderisi")
  const byH2 = textBox.closest('div:has(> h2)');
  if (byH2) return byH2;

  // Legacy selectors
  const byClass = textBox.closest('article, .feed-shared-update-v2, .occludable-update, [data-urn], .artdeco-card');
  if (byClass) return byClass;

  // Fallback: walk up 7 levels
  let el = textBox;
  for (let i = 0; i < 7; i++) {
    if (el.parentElement && el.parentElement.tagName !== 'BODY') el = el.parentElement;
    else break;
  }
  return el;
}

// Main scan function
function scanAndFilter() {
  if (!isExtensionActive) return;

  const textBoxes = document.querySelectorAll('[data-testid="expandable-text-box"]:not([data-ai-scanned="true"])');

  textBoxes.forEach(box => {
    box.setAttribute('data-ai-scanned', 'true');

    const text = box.textContent || '';
    const matched = containsKeyword(text);

    if (matched) {
      const card = getPostCard(box);
      if (card && !card.hasAttribute('data-ai-hidden')) {
        card.setAttribute('data-ai-hidden', 'true');
        card.setAttribute('style', 'display: none !important;');

        // Add to in-memory session log
        const snippet = text.trim().replace(/\s+/g, ' ').substring(0, 90) + '…';
        sessionLog.unshift({ snippet, keyword: matched, time: Date.now() });
        if (sessionLog.length > 100) sessionLog.pop();
      }
    }
  });
}

// Observe DOM for infinite scroll
const observer = new MutationObserver(() => {
  scanAndFilter();
});

observer.observe(document.body, { childList: true, subtree: true });
