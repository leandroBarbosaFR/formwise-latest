import {defineArrayMember, defineField, defineType} from 'sanity'
import {PlugIcon} from '@sanity/icons/Plug'
import {LANGUAGES} from '../../languages'

// Site-wide third-party services. Not translated: one document for every language.
export const integrationsType = defineType({
  name: 'integrations',
  title: 'Integrations',
  type: 'document',
  icon: PlugIcon,
  fields: [
    defineField({
      name: 'googleSiteVerification',
      title: 'Google Search Console verification',
      description: 'Only the content value of the "google-site-verification" meta tag Google gives you.',
      type: 'string',
    }),
    defineField({
      name: 'bingSiteVerification',
      title: 'Bing Webmaster Tools verification',
      description: 'Only the content value of the "msvalidate.01" meta tag.',
      type: 'string',
    }),
    defineField({
      name: 'googleTagManagerId',
      title: 'Google Tag Manager container ID',
      description:
        'e.g. GTM-XXXXXXX. Loaded with every Google consent refused by default; the Axeptio banner (Google Consent Mode v2) grants it when visitors accept.',
      type: 'string',
      validation: (rule) => rule.regex(/^GTM-[A-Z0-9]+$/, {name: 'GTM container ID'}),
    }),
    defineField({
      name: 'axeptio',
      title: 'Axeptio (cookie banner)',
      type: 'object',
      options: {collapsible: false},
      fields: [
        defineField({
          name: 'clientId',
          title: 'Project ID',
          description: 'In Axeptio: your project → Integration. Leave empty to turn the banner off.',
          type: 'string',
        }),
        defineField({
          name: 'cookiesVersions',
          title: 'Banner per language',
          description:
            'The "Cookies version" of each banner. Languages without one use the French banner, then the first one in the list.',
          type: 'array',
          of: [
            defineArrayMember({
              name: 'cookiesVersion',
              type: 'object',
              fields: [
                defineField({
                  name: 'language',
                  type: 'string',
                  options: {list: LANGUAGES.map(({id, title}) => ({title, value: id}))},
                  validation: (rule) => rule.required(),
                }),
                defineField({name: 'version', title: 'Cookies version', type: 'string', validation: (rule) => rule.required()}),
              ],
              preview: {select: {title: 'language', subtitle: 'version'}},
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'hubspot',
      title: 'HubSpot (chatbot and contact form)',
      type: 'object',
      options: {collapsible: false},
      fields: [
        defineField({
          name: 'portalId',
          title: 'Hub ID',
          description: 'The number shown in HubSpot under your account name. Leave empty to turn HubSpot off.',
          type: 'string',
          validation: (rule) => rule.regex(/^\d+$/, {name: 'Hub ID (digits only)'}),
        }),
        defineField({
          name: 'region',
          title: 'Data region',
          description: 'Europe if your HubSpot address starts with app-eu1.hubspot.com.',
          type: 'string',
          options: {
            list: [
              {title: 'Europe (eu1)', value: 'eu1'},
              {title: 'North America (na1)', value: 'na1'},
            ],
            layout: 'radio',
          },
          initialValue: 'eu1',
        }),
        defineField({
          name: 'chat',
          title: 'Show the chatbot on the website',
          description:
            'The chatbot itself is built in HubSpot → Chatflows. It only appears once the visitor accepts "hubspot" in the Axeptio banner, so HubSpot must be one of the services of every banner.',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({
          name: 'contactFormId',
          title: 'Contact form ID',
          description:
            'The ID (GUID) of a HubSpot form with the fields email, firstname, lastname, company and message. Messages from the contact page are then also added to HubSpot.',
          type: 'string',
          validation: (rule) =>
            rule.regex(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i, {name: 'form ID'}),
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Integrations'})},
})
