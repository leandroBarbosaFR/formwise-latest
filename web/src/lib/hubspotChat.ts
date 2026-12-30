// HubSpot chatbot. Its script sets cookies, so it is only loaded once the visitor accepts HubSpot in
// the Axeptio banner, and it is removed if they change their mind.
// Which bot shows on which page or language is decided in HubSpot (Chatflows → Target).

interface AxeptioSdk {
	on(event: 'cookies:complete', callback: (choices: Record<string, boolean>) => void): void;
}

declare global {
	interface Window {
		_axcb?: { push(callback: (sdk: AxeptioSdk) => void): unknown };
		HubSpotConversations?: { clear(options?: { resetWidget?: boolean }): void; widget: { load(): void; remove(): void } };
	}
}

const SCRIPT_ID = 'hs-script-loader';

export function initHubspotChat() {
	const config = document.querySelector<HTMLElement>('[data-hubspot-chat]')?.dataset;
	if (!config?.hubspotChat) return;
	const { hubspotChat: portalId, region } = config;

	window._axcb = window._axcb || [];
	window._axcb.push((axeptio) =>
		// Fires on every page with the saved choices, and again each time they change
		axeptio.on('cookies:complete', (choices) => {
			const accepted = Object.entries(choices).some(([vendor, ok]) => ok && /hubspot/i.test(vendor));
			if (accepted) show(portalId, region);
			else hide();
		}),
	);
}

function show(portalId: string, region?: string) {
	if (document.getElementById(SCRIPT_ID)) {
		window.HubSpotConversations?.widget.load();
		return;
	}
	const script = document.createElement('script');
	script.id = SCRIPT_ID;
	script.async = true;
	script.src = `https://js${region === 'na1' ? '' : '-eu1'}.hs-scripts.com/${portalId}.js`;
	document.body.append(script);
}

function hide() {
	window.HubSpotConversations?.clear();
	window.HubSpotConversations?.widget.remove();
}
