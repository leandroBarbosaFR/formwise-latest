import type { Integrations } from './types';

// Adds a contact form message to HubSpot through the Forms API (no key needed: portal and form IDs are public)
// https://developers.hubspot.com/docs/api-reference/legacy/marketing/forms/v3-legacy/submit-data-unauthenticated

interface Submission {
	name: string;
	email: string;
	organization: string;
	message: string;
	pageUri: string;
	hutk?: string;
}

// True when HubSpot accepted the message, false when it is not set up or refused it
export async function sendToHubspot(config: Integrations['hubspot'], lead: Submission): Promise<boolean> {
	if (!config?.portalId || !config.contactFormId) return false;

	const [firstname, ...rest] = lead.name.split(/\s+/);
	const fields = { email: lead.email, firstname, lastname: rest.join(' '), company: lead.organization, message: lead.message };
	const host = config.region === 'na1' ? 'api.hsforms.com' : 'api-eu1.hsforms.com';

	const response = await fetch(
		`https://${host}/submissions/v3/integration/submit/${config.portalId}/${config.contactFormId}`,
		{
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				fields: Object.entries(fields)
					.filter(([, value]) => value)
					.map(([name, value]) => ({ objectTypeId: '0-1', name, value })),
				context: { pageUri: lead.pageUri, ...(lead.hutk && { hutk: lead.hutk }) },
			}),
			signal: AbortSignal.timeout(5000),
		},
	);
	if (!response.ok) console.error('Contact form: HubSpot refused the message', response.status, await response.text());
	return response.ok;
}
