import { IExecuteFunctions, INodeProperties } from 'n8n-workflow';

/**
 * Build the Apify Actor input from node parameters.
 * Only the real Actor inputs are sent; the Output / Fields parameters shape the
 * data we return, they are not part of the Actor input.
 */
export function buildActorInput(
	context: IExecuteFunctions,
	itemIndex: number,
	defaultInput: Record<string, any>,
): Record<string, any> {
	const operation = context.getNodeParameter('operation', itemIndex) as string;

	if (operation === 'get') {
		return {
			...defaultInput,
			profileUrls: [],
			postUrls: context.getNodeParameter('postUrls', itemIndex, []) as string[],
		};
	}

	// discover
	const input: Record<string, any> = {
		...defaultInput,
		profileUrls: context.getNodeParameter('profileUrls', itemIndex, []) as string[],
		postUrls: [],
		maxPostsPerProfile: context.getNodeParameter('maxPostsPerProfile', itemIndex),
	};

	const startDate = context.getNodeParameter('startDate', itemIndex, '') as string;
	const endDate = context.getNodeParameter('endDate', itemIndex, '') as string;
	if (startDate) {
		input.startDate = startDate;
	}
	if (endDate) {
		input.endDate = endDate;
	}
	return input;
}

const resourceProperties: INodeProperties[] = [
	{
		displayName: 'Resource',
		name: 'resource',
		type: 'options',
		noDataExpression: true,
		options: [
			{
				name: 'Post',
				value: 'post',
			},
		],
		default: 'post',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['post'],
			},
		},
		options: [
			{
				name: 'Discover',
				value: 'discover',
				action: 'Discover posts from one or more profiles',
				description: 'Discover recent posts from one or more profile URLs',
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get posts by URL',
				description: 'Fetch one or more specific post URLs',
			},
		],
		default: 'discover',
	},
];

const actorProperties: INodeProperties[] = [
	{
		displayName: 'Profile URLs',
		name: 'profileUrls',
		type: 'string',
		typeOptions: { multipleValues: true, multipleValueButtonText: 'Add Profile URL' },
		default: [],
		placeholder: 'https://www.linkedin.com/in/williamhgates',
		description: 'Profile URLs to discover posts from, newest first. Up to 25 per run.',
		displayOptions: { show: { resource: ['post'], operation: ['discover'] } },
	},
	{
		displayName: 'Max Posts per Profile',
		name: 'maxPostsPerProfile',
		type: 'number',
		default: 20,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Maximum number of posts to return for each profile URL',
		displayOptions: { show: { resource: ['post'], operation: ['discover'] } },
	},
	{
		displayName: 'Start Date',
		name: 'startDate',
		type: 'string',
		default: '',
		placeholder: 'YYYY-MM-DD',
		description: 'Only discover posts on or after this date (applies to profile discovery only)',
		displayOptions: { show: { resource: ['post'], operation: ['discover'] } },
	},
	{
		displayName: 'End Date',
		name: 'endDate',
		type: 'string',
		default: '',
		placeholder: 'YYYY-MM-DD',
		description: 'Only discover posts on or before this date (applies to profile discovery only)',
		displayOptions: { show: { resource: ['post'], operation: ['discover'] } },
	},
	{
		displayName: 'Post URLs',
		name: 'postUrls',
		type: 'string',
		typeOptions: { multipleValues: true, multipleValueButtonText: 'Add Post URL' },
		default: [],
		placeholder: 'https://www.linkedin.com/posts/...-activity-1234567890',
		description: 'Specific post URLs to fetch. Each returns one item. Up to 1000 per run.',
		displayOptions: { show: { resource: ['post'], operation: ['get'] } },
	},
];

const outputProperties: INodeProperties[] = [
	{
		displayName: 'Output',
		name: 'output',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['post'] } },
		options: [
			{
				name: 'Raw',
				value: 'raw',
				description: 'Return every field the API produces for each post',
			},
			{
				name: 'Selected Fields',
				value: 'selected',
				description: 'Choose exactly which fields to return',
			},
			{
				name: 'Simplified',
				value: 'simplified',
				description: 'Return a compact set of the most useful post fields',
			},
		],
		default: 'simplified',
		description: 'How much data to return for each post',
	},
	{
		displayName: 'Fields to Include',
		name: 'fields',
		type: 'multiOptions',
		displayOptions: {
			show: { resource: ['post'], output: ['selected'] },
		},
		options: [
			{ name: 'Author', value: 'authorName' },
			{ name: 'Author Followers', value: 'authorFollowers' },
			{ name: 'Author Headline', value: 'authorHeadline' },
			{ name: 'Author Type', value: 'authorType' },
			{ name: 'Author URL', value: 'authorUrl' },
			{ name: 'Comments', value: 'numComments' },
			{ name: 'Date Posted', value: 'datePosted' },
			{ name: 'Embedded Links', value: 'embeddedLinks' },
			{ name: 'Error Message', value: 'error_message' },
			{ name: 'Error Type', value: 'error_type' },
			{ name: 'Fetched At', value: 'fetched_at' },
			{ name: 'Hashtags', value: 'hashtags' },
			{ name: 'Images', value: 'images' },
			{ name: 'Post ID', value: 'postId' },
			{ name: 'Post Type', value: 'postType' },
			{ name: 'Post URL', value: 'postUrl' },
			{ name: 'Reactions', value: 'numLikes' },
			{ name: 'Result Type', value: 'result_type' },
			{ name: 'Shares', value: 'numShares' },
			{ name: 'Source URL', value: 'sourceUrl' },
			{ name: 'Summary', value: 'summary' },
			{ name: 'Tagged Companies', value: 'taggedCompanies' },
			{ name: 'Tagged People', value: 'taggedPeople' },
			{ name: 'Text', value: 'text' },
			{ name: 'Title', value: 'title' },
			{ name: 'Top Comments', value: 'topComments' },
			{ name: 'Videos', value: 'videos' },
		],
		default: ['authorName', 'text', 'numLikes', 'numComments', 'postUrl'],
		description: 'Which fields to return when Output is set to Selected Fields',
	},
];

const authenticationProperties: INodeProperties[] = [
	{
		displayName: 'Authentication',
		name: 'authentication',
		type: 'options',
		options: [
			{
				name: 'API Key',
				value: 'apifyApi',
			},
			{
				name: 'OAuth2',
				value: 'apifyOAuth2Api',
			},
		],
		default: 'apifyApi',
		description: 'Choose which authentication method to use',
	},
];

export const properties: INodeProperties[] = [
	...resourceProperties,
	...actorProperties,
	...outputProperties,
	...authenticationProperties,
];
