import Head from 'next/head';
import Image from 'next/image';
import Icons from '../../components/modules/Icons/Icons';
import FileExplorer from '../../components/windows/FileExplorer/FileExplorer';
import styles from '../../styles/utils/List.module.css';
import type { ProjectType } from '../../types';

function Projects({ data }: { data: ProjectType[] }) {
	const content = () => {
		const getDate = (date: string) => {
			const dateString = new Date(date).toLocaleDateString('en-GB', {
				year: 'numeric',
				month: '2-digit',
				day: '2-digit',
				hour: '2-digit',
				minute: '2-digit',
			});
			return dateString.replace(',', '');
		};

		const formatSize = (size: number) => {
			if (size > 1024) {
				return `${(size / 1024).toFixed(2)} MB`;
			}
			return `${size} KB`;
		};

		return (
			<>
				<div className={styles.listItemContainer}>
					{data.map((project) => (
						<div
							className={styles.listItem}
							key={project.id}
							onClick={() =>
								window.open(
									project.html_url,
									'_blank',
									'noopener,noreferrer',
								)
							}
						>
							<div className={styles.listItemName}>
								<Image
									src="/svg/github.svg"
									unoptimized
									alt="icon"
									width={16}
									height={16}
								></Image>
								<p>{project.name}</p>
							</div>
							<p className={styles.listItemDateModified}>
								{getDate(project.updated_at)}
							</p>
							<p className={styles.listItemType}>Shortcut</p>
							<p className={styles.listItemSize}>
								{formatSize(project.size)}
							</p>
						</div>
					))}
				</div>
			</>
		);
	};
	return (
		<>
			<Head>
				<title>Anuj - Projects</title>
				<link
					rel="canonical"
					href="https://www.kassq.dev/explorer/projects"
				/>

				{/* Description */}
				<meta
					name="description"
					content="A list of my open source projects from GitHub."
				/>

				{/* OpenGraph */}
				<meta property="og:title" content="Anuj - Projects" />
				<meta
					property="og:url"
					content="https://www.kassq.dev/explorer/projects"
				/>
				<meta
					property="og:description"
					content="A list of my open source projects from GitHub."
				/>
			</Head>
			<div style={{ height: '100%' }}>
				<FileExplorer
					icon="folder"
					folder="Projects"
					// Falsy lets FileExplorer render its own
					// "This folder is empty." message.
					component={data.length ? content() : undefined}
					topNav={true}
				/>
				<Icons />
			</div>
		</>
	);
}

export async function getStaticProps() {
	const res = await fetch(
		'https://api.github.com/users/anujgolhar3-commits/repos',
	);
	const json = await res.json();

	// GitHub answers with an object (not an array) when rate-limited.
	const repos: ProjectType[] = Array.isArray(json) ? json : [];

	const data = repos.filter(
		(project: ProjectType) =>
			project.fork === false &&
			project.full_name !== 'anujgolhar3-commits/anujgolhar3-commits',
	);

	return {
		props: { data },
		revalidate: 10,
	};
}

export default Projects;
