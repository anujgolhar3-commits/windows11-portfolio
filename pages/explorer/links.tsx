import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import Icons from '../../components/modules/Icons/Icons';
import FileExplorer from '../../components/windows/FileExplorer/FileExplorer';
import styles from '../../styles/utils/List.module.css';

function Links() {
	const content = () => {
		return (
			<>
				<div className={styles.listItemContainer}>
					<Link
						href="https://www.linkedin.com/in/anuj-golhar-775101387"
						className={styles.listItem}
						target="_blank"
						rel="noopener noreferrer"
					>
						<div className={styles.listItemName}>
							<Image
								src="/svg/linkedin.svg"
								unoptimized
								alt="icon"
								width={18}
								height={18}
							></Image>
							<p>LinkedIn</p>
						</div>
						<p className={styles.listItemDateModified}></p>
						<p className={styles.listItemType}>Shortcut</p>
						<p className={styles.listItemSize}></p>
					</Link>
					<Link
						href="https://github.com/anujgolhar3-commits"
						className={styles.listItem}
						target="_blank"
						rel="noopener noreferrer"
					>
						<div className={styles.listItemName}>
							<Image
								src="/svg/github.svg"
								unoptimized
								alt="icon"
								width={18}
								height={18}
							></Image>
							<p>GitHub</p>
						</div>
						<p className={styles.listItemDateModified}></p>
						<p className={styles.listItemType}>Shortcut</p>
						<p className={styles.listItemSize}></p>
					</Link>
					<Link
						href="mailto:anujgolhar3@gmail.com"
						className={styles.listItem}
					>
						<div className={styles.listItemName}>
							<Image
								src="/svg/email.svg"
								unoptimized
								alt="Email"
								width={18}
								height={18}
							></Image>
							<p>Email</p>
						</div>
						<p className={styles.listItemDateModified}></p>
						<p className={styles.listItemType}>Email</p>
						<p className={styles.listItemSize}></p>
					</Link>
					<Link
						href="https://open.spotify.com/user/313aiufwg442nmmyc2i63xfas5ry"
						className={styles.listItem}
						target="_blank"
						rel="noopener noreferrer"
					>
						<div className={styles.listItemName}>
							<Image
								src="/svg/spotify.svg"
								unoptimized
								alt="icon"
								width={18}
								height={18}
							></Image>
							<p>Spotify</p>
						</div>
						<p className={styles.listItemDateModified}></p>
						<p className={styles.listItemType}>Shortcut</p>
						<p className={styles.listItemSize}></p>
					</Link>
				</div>
			</>
		);
	};
	return (
		<>
			<Head>
				<title>Anuj - Links</title>
				<link
					rel="canonical"
					href="https://www.kassq.dev/explorer/links"
				/>

				{/* Description */}
				<meta
					name="description"
					content="All my social media links combined in one place. How cool is that?"
				/>

				{/* OpenGraph */}
				<meta property="og:title" content="Anuj - Links" />
				<meta
					property="og:url"
					content="https://www.kassq.dev/explorer/links"
				/>
				<meta
					property="og:description"
					content="All my social media links combined in one place. How cool is that?"
				/>
			</Head>
			<div style={{ height: '100%' }}>
				<FileExplorer
					icon="folder"
					folder="Links"
					topNav={true}
					component={content()}
				/>
				<Icons />
			</div>
		</>
	);
}

export default Links;
