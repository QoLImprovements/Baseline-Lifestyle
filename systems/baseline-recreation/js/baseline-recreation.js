import './games-server-storage-ui.js?v=RECREATION_STATUS_20261220_1';
import './baseline-recreation-loader.js?v=RECREATION_STATUS_20261220_2';

// Independently preloaded by baseline-recreation.html so a failure in either
// optional game cannot prevent the Hub bootstrap from running:
// ../games/darts-focused/js/darts-focused.js
// ../games/badminton-focused/js/badminton-focused.js
// ../games/baseline-realm/shared/js/realm-entry.js

// The storage UI import has now painted the authoritative account status.
document.dispatchEvent(new CustomEvent('baseline:recreation:summary-ready'));
