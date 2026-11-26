Notes for the reviewer (English, plain text)

Tourmentin warns the user when a web page imitates a French official service (tax office, health insurance, post office...) while the user is about to type a login or a payment detail. Free and open source (AGPL-3.0-or-later). Source archive attached: see BUILD-README (LISEZ-MOI-CONSTRUCTION.md) in it; Node 24, `npm ci` in listes/ and extension/, then `TOURMENTIN_FIREFOX_LISTE=1 npx vite build --mode firefox` after `npm run preparer-socle`. The version / version_name fields of the manifest come from the git history, which is not in the archive (version 0.1.0 and "sans-git" there); everything else is identical.

Why <all_urls> (host permission and content script): a phishing page can be at any address, so the content script must examine every page to recognise an imitation. It reads the address, the title, the visible text, the links and the TYPE and LABEL of form fields. It NEVER reads the value of a field (it only counts the number of characters typed in a sensitive field, without reading them). It adds one thing to the page: a warning banner. No page content, no URL and no typed text is sent anywhere without an explicit user confirmation (setting "send": never / ask before each send (default) / automatic for the user's own reports).

Network: (1) once an hour, the extension downloads signed lists from https://tourmentin.fr/listes/. The lists contain only data (domain names, fingerprints, numbers, literal strings), verified with an Ed25519 signature (WebCrypto) before use. No code is downloaded, no eval, no new Function, no remote script, no dynamic import. (2) When the user reports a page, the extension shows what would be sent to https://tourmentin.fr/api/v1 and sends it only after confirmation.

data_collection_permissions: required browsingActivity and websiteContent (address without variable part and visible text with image addresses, sent only after the user confirms a report); optional technicalAndInteraction.

Permissions: storage (settings, downloaded lists, local declarations list, per-tab analysis in session storage), alarms (hourly list refresh), webNavigation (detect single-page-app navigation to discard the old analysis).

Update channel: this listed version has no update_url. A separate self-hosted (unlisted) channel exists for the same add-on id; please do not take it into account for this review.

Test: open any page with a password field on a site whose address is unknown to the lists: a discreet banner invites to check the address. The extension popup summarises in one line what it knows about the page.
Contact: contact@tourmentin.fr
