import Topics from '$lib/models/Topic.js';
import { sequelize } from '$api/database/db.js';
import Variables from '$api/globalVariables.js';

/** @type {import('./$types').RequestHandler} */
export async function GET({ url }: { url: URL }) {
	Variables.pauseAddingRepos();

	return new Response(JSON.stringify(await Topics.findAll()));
}
