/** @type {import('next').NextConfig} */
const repoName = 'etsy-pricing-optimizer';
const isGithubPages = process.env.DEPLOY_TARGET === 'github-pages';

const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  images: {
    unoptimized: true
  },
  ...(isGithubPages
    ? {
        basePath: `/${repoName}`,
        assetPrefix: `/${repoName}/`
      }
    : {})
};

export default nextConfig;
