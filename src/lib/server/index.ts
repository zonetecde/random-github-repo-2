// place files you want to import through the `$lib` alias in this folder.
import Repo from '$lib/models/Repo.js';
import Topic from '$lib/models/Topic.js';
import { Sequelize } from '@sequelize/core';

import fs from 'fs';

type RepoJson = {
	RepoId?: number | null;
	Star?: number | null;
	Topics?: string | null;
};

type TopicJson = {
	NumberOfRepo?: number;
	Name?: string;
	ImageUrl?: string;
	Description?: string;
	Tag?: string;
};

const sequelize = new Sequelize('sqlite:./database/database.db', { logging: false });

if (!Repo.isInitialized()) {
	console.log('Initializing repo table...');
	sequelize.addModels([Repo]);
}

if (!Topic.isInitialized()) {
	console.log('Initializing topic table...');
	sequelize.addModels([Topic]);
}

sequelize.sync().then(() => {
	//addReposFromFile();
	//addTopicsFromFile();
	// Add repos to the database from the github API
});

process.on('exit', () => {
	console.log('Closing database connection...');
	sequelize.close();
});

export async function addReposFromFile() {
	try {
		const data = fs.readFileSync('./database/jsonData.json', 'utf8');
		const jsonObject: RepoJson[] = JSON.parse(data);

		console.log('Adding repos from JSON file...');

		// Set the batch size to control parallelism
		const batchSize = 100_000; // Adjust this based on your requirements

		const array: { repoId: number; star: number; topics: string }[] = [];

		for (let i = 0; i < jsonObject.length; i += batchSize) {
			const batch = jsonObject.slice(i, i + batchSize);

			await Promise.all(
				batch.map(async (element: RepoJson) => {
					let topics = (element.Topics ?? '').slice(1, -1);
					if (topics.length > 0) {
						if (!topics.startsWith(',')) topics = ',' + topics;
						if (!topics.endsWith(',')) topics = topics + ',';
					}

					const repoId = element.RepoId;

					if (repoId) {
						array.push({
							repoId: repoId,
							star: element.Star ?? 0,
							topics: topics
						});
					}
				})
			);

			console.log('+100 000 repos added.');
		}

		console.log('Adding repos to database...');
		console.log('Number of repos to add:', array.length);

		Repo.bulkCreate(array, { ignoreDuplicates: true })
			.then(() => {
				console.log('Done adding repos from JSON file.');
			})
			.catch((error) => {
				console.error('Error adding repos:', error);
			});
	} catch (error) {
		console.error('Error reading file or adding repos:', error);
	}
}

export async function addTopicsFromFile() {
	const data = fs.readFileSync('./database/topicsJson.json', 'utf8');
	const jsonObject: TopicJson[] = JSON.parse(data);

	console.log('Adding topics from JSON file...');
	console.log('Number of topics to add:', jsonObject.length);

	jsonObject.forEach(async (element: TopicJson) => {
		await Topic.create({
			numberOfRepo: element.NumberOfRepo ?? 0,
			name: element.Name ?? '',
			imageUrl: element.ImageUrl ?? '',
			description: element.Description ?? '',
			tag: element.Tag ?? ''
		});

		console.log('Topic added:', element.Name);
	});

	console.log('Done adding topics from JSON file.');
}

export { sequelize };
