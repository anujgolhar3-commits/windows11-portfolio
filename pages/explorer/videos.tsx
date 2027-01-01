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

function Videos({ data }: { data: MediaType[] }) {
	const [openVideo, setOpenVideo] = useState<MediaType | null>(null);

	const DraggableWindowContext = useContext(Context);
	const [windowState, setWindowState] =
		DraggableWindowContext.windowPriorityState;

	const content = () => {
		return (
			<div className={styles.wrapper}>
				{data.map((video) => (
					<div
						className={`${styles.mediaItem} no_click`}
						key={video.secure_url}
						onClick={async () => {
							setOpenVideo(video);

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
								src={video.thumbnail}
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
							{video.filename}.{video.format}
						</p>
					</div>
				))}
			</div>
		);
	};

	return (
		<>
			<Head>
				<title>kassq - Videos</title>
				<link
					rel="canonical"
					href="https://www.kassq.dev/explorer/videos"
				/>

				{/* Description */}
				<meta
					name="description"
					content="Here you can find funny dog and cat videos I randomly post sometimes. Maybe horses too."
				/>

				{/* OpenGraph */}
				<meta property="og:title" content="Kassq - Videos" />
				<meta
					property="og:url"
					content="https://www.kassq.dev/explorer/videos"
				/>
				<meta
					property="og:description"
					content="Here you can find funny dog and cat videos I randomly post sometimes. Maybe horses too."
				/>
			</Head>
			<div style={{ height: '100%' }}>
				{openVideo && (
					<MediaPlayer
						closeMedia={setOpenVideo}
						media={openVideo}
						component={
							<video
								controls
								autoPlay
								src={openVideo.secure_url}
								style={{ width: '100%', height: '100%' }}
							/>
						}
					/>
				)}
				<FileExplorer
					folder="Videos"
					topNav={false}
					icon="videos"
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
	const videoDirectory = join(process.cwd(), 'public', 'videos');
	const videoFiles = await readdir(videoDirectory, { withFileTypes: true });
	const localData: MediaType[] = videoFiles
		.filter(
			(entry) =>
				entry.isFile() &&
				/\.(avi|m4v|mov|mp4|webm)$/i.test(entry.name),
		)
		.sort((first, second) => first.name.localeCompare(second.name))
		.map(({ name }) => {
			const extension = extname(name);
			const filename = basename(name, extension);
			const thumbnail = `/videos/thumbnails/${encodeURIComponent(filename)}.jpg`;
			const secure_url = `/videos/${encodeURIComponent(name)}`;

			return {
				filename,
				format: extension.slice(1).toLowerCase(),
				thumbnail,
				secure_url,
				public_id: filename,
				url: secure_url,
			};
		});

	let cloudinaryData: MediaType[] = [];
	const { CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_CLOUD_NAME } =
		process.env;

	if (CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET && CLOUDINARY_CLOUD_NAME) {
		const response = await fetch(
			`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/resources/video?max_results=100`,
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
				`Cloudinary video request failed with status ${response.status}`,
			);
		}
		const result = await response.json();
		const resources: MediaType[] = Array.isArray(result?.resources)
			? result.resources
			: [];

		cloudinaryData = resources.map((video) => {
			const filename = video.public_id.replace('videos/', '');
			return {
				...video,
				thumbnail: (
					video.secure_url.split('.').slice(0, -1).join('.') + '.webp'
				).replace('/upload/', '/upload/q_auto:low/'),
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

export default Videos;
