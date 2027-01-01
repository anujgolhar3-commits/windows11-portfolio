import Head from 'next/head';
import Image from 'next/image';
import { readdir } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { useContext, useState } from 'react';
import Icons from '../../components/modules/Icons/Icons';
import { handleWindowPriority } from '../../components/utils/WindowPriority/WindowPriority';
import FileExplorer from '../../components/windows/FileExplorer/FileExplorer';
import MediaPlayer from '../../components/windows/MediaPlayer/MediaPlayer';
import { Context } from '../../context/ContextProvider';
import styles from '../../styles/utils/MediaGrid.module.css';
import type { MediaType } from '../../types';

function Pictures({ data }: { data: MediaType[] }) {
	const [openImage, setOpenImage] = useState<MediaType | null>(null);

	const DraggableWindowContext = useContext(Context);
	const [windowState, setWindowState] =
		DraggableWindowContext.windowPriorityState;

	const content = () => {
		return (
			<div className={styles.wrapper}>
				{data.map((image) => (
					<div
						className={`${styles.mediaItem} no_click`}
						key={image.secure_url}
						onClick={async () => {
							setOpenImage(image);

							const newWindowState = await handleWindowPriority({
								windowName: 'mediaPlayer',
								windowPriority: windowState,
							});
							if (!newWindowState) return;
							setWindowState(newWindowState);
						}}
					>
						<div className={styles.imageWrapper}>
							<Image
								className="no_click"
								src={image.url}
								alt="icon"
								width={100}
								height={100}
								style={{
									width: '100%',
									height: '100%',
									objectFit: 'contain',
								}}
							/>
						</div>
						<p className="no_click">
							{image.filename}.{image.format}
						</p>
					</div>
				))}
			</div>
		);
	};

	return (
		<>
			<Head>
				<title>kassq - Pictures</title>
				<link
					rel="canonical"
					href="https://www.kassq.dev/explorer/pictures"
				/>

				{/* Description */}
				<meta
					name="description"
					content="Funny memes and pictures from the internet."
				/>

				{/* OpenGraph */}
				<meta property="og:title" content="Kassq - Pictures" />
				<meta
					property="og:url"
					content="https://www.kassq.dev/explorer/pictures"
				/>
				<meta
					property="og:description"
					content="Funny memes and pictures from the internet."
				/>
			</Head>
			<div style={{ height: '100%' }}>
				{openImage && (
					<MediaPlayer
						media={openImage}
						closeMedia={setOpenImage}
						component={
							<Image
								src={openImage.url}
								alt="icon"
								fill
								sizes="860px"
								style={{ objectFit: 'contain' }}
							/>
						}
					/>
				)}
				<FileExplorer
					folder="Pictures"
					topNav={false}
					icon="pictures"
					// Falsy lets FileExplorer render its own
					// "This folder is empty." message.
					component={data.length ? content() : undefined}
				/>
				<Icons />
			</div>
		</>
	);
}

export async function getStaticProps() {
	const pictureDirectory = join(
		process.cwd(),
		'public',
		'images',
		'pictures',
	);
	const pictureFiles = await readdir(pictureDirectory);
	const localData: MediaType[] = pictureFiles
		.filter((file) => /\.(avif|gif|jpe?g|png|webp)$/i.test(file))
		.sort((first, second) => first.localeCompare(second))
		.map((file) => {
			const extension = extname(file);
			const filename = basename(file, extension);
			const url = `/images/pictures/${encodeURIComponent(file)}`;

			return {
				filename,
				format: extension.slice(1).toLowerCase(),
				thumbnail: url,
				secure_url: url,
				public_id: filename,
				url,
			};
		});

	let cloudinaryData: MediaType[] = [];
	const { CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_CLOUD_NAME } =
		process.env;

	if (CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET && CLOUDINARY_CLOUD_NAME) {
		const response = await fetch(
			`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/resources/image?max_results=100`,
			{
				headers: {
					Authorization: `Basic ${Buffer.from(
						`${CLOUDINARY_API_KEY}:${CLOUDINARY_API_SECRET}`,
					).toString('base64')}`,
				},
			},
		);
		if (!response.ok) {
			throw new Error(
				`Cloudinary image request failed with status ${response.status}`,
			);
		}
		const result = await response.json();
		const resources: MediaType[] = Array.isArray(result?.resources)
			? result.resources
			: [];

		cloudinaryData = resources.map((image) => {
			const filename = image.public_id.replace('images/', '');
			return {
				...image,
				url: image.secure_url.replace('/upload/', '/upload/q_auto:low/'),
				filename:
					filename.length > 25 ? filename.slice(0, 25) : filename,
			};
		});
	}

	return {
		props: {
			data: [...localData, ...cloudinaryData],
		},
		revalidate: 10,
	};
}

export default Pictures;
