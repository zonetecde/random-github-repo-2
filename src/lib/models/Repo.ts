import {
	DataTypes,
	Model,
	type InferAttributes,
	type InferCreationAttributes,
	type CreationOptional
} from '@sequelize/core';

import { Attribute, PrimaryKey, AutoIncrement, NotNull } from '@sequelize/core/decorators-legacy';

export default class Repo extends Model<InferAttributes<Repo>, InferCreationAttributes<Repo>> {
	@Attribute(DataTypes.INTEGER)
	@PrimaryKey
	@AutoIncrement
	declare id: CreationOptional<number>;

	@Attribute(DataTypes.INTEGER)
	@NotNull
	declare repoId: number;

	@Attribute(DataTypes.INTEGER)
	@NotNull
	declare star: number;

	@Attribute(DataTypes.STRING)
	@NotNull
	declare topics: string;
}

type GithubRepoData = {
	name?: string | null;
	full_name: string;
	description?: string | null;
	id: number;
	language?: string | null;
	stargazers_count: number;
	topics?: string[];
};

export class CRepo {
	RepoName: string;
	Creator: string;
	Category: string;
	Description: string;
	Id: number;
	ImageUrl: string;
	ProgrammingLanguage: string;
	Star: number;
	Topics: string;

	constructor(item: GithubRepoData, randomRepo: Repo) {
		this.RepoName = item.name ?? '';
		this.Creator = item.full_name.split('/')[0] ?? '';
		this.Category = '';
		this.Description = item.description ?? '';
		this.Id = item.id;
		this.ImageUrl = '';
		this.ProgrammingLanguage = item.language ?? '';
		this.Star = randomRepo.star;
		this.Topics = randomRepo.topics.slice(1, -1);

		// Update the star count if it's different
		if (this.Star !== item.stargazers_count) {
			randomRepo
				.update({ star: item.stargazers_count })
				.catch((error) => console.error('Failed to update star count:', error));
			console.log('Updated star count');
		}

		// Update the topics if it's different
		const topicArray = this.Topics.split(',');
		const itemTopics = item.topics ?? [];

		// If topics from the repo are missing from the database, add them
		if (itemTopics.every((topic: string) => topicArray.includes(topic)) === false) {
			// Add the repo's topics that are missing from the database
			itemTopics.forEach((topic: string) => {
				if (!topicArray.includes(topic)) {
					topicArray.push(topic);
				}
			});

			// Update the repo's topics
			const newTopics = ',' + topicArray.join(',') + ',';

			if (newTopics !== ',,') {
				// console.log('Old topics:', this.Topics);
				// console.log('New topics:', newTopics);

				randomRepo
					.update({ topics: newTopics })
					.catch((error) => console.error('Failed to update topics:', error));
				console.log('Updated topics');
			}
		}
	}
}
