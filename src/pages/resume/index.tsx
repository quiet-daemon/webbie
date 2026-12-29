import Head from 'next/head';
import React from 'react';

import withPageTransition from '../../components/hoc/with-page-transition';
import Page from '../../components/page/Page';
import PageBody from '../../components/page-body/PageBody';
import PageHeader from '../../components/page-header/PageHeader';

/**
 * Comes from the resume repo, see the rewrites in next.config.js.
 */
const RESUME_URL = '/resume.pdf';

/**
 * Represents the resume page of the application.
 */
const ResumePage: React.FC = () => (
  <>
    <Head>
      <title>Resume - Krishna Kishore</title>

      <meta property="og:title" content="Resume - Krishna Kishore" />
      <meta property="og:type" content="website" />
      <meta
        property="og:url"
        content={`${process.env.NEXT_PUBLIC_FRONT_END_DOMAIN}/resume`}
      />

      <meta name="twitter:title" content="Resume - Krishna Kishore" />
      <meta
        name="twitter:description"
        content="Read or download the latest version of my resume."
      />
      <meta
        name="description"
        content="Read or download the latest version of Krishna Kishore's resume."
      />
    </Head>
    <Page>
      <PageHeader
        title="Resume"
        description="My career so far. This is always the latest version."
      />
      <PageBody>
        <div className="flex flex-wrap gap-4 mb-8">
          <a
            className="px-6 py-3 font-bold border-2 border-primary bg-primary text-dark hover:bg-primary-tint transition-colors"
            href={RESUME_URL}
            target="_blank"
            rel="noreferrer">
            Open PDF
          </a>
          <a
            className="px-6 py-3 font-bold border-2 border-primary text-primary hover:bg-dark-tint transition-colors"
            href={RESUME_URL}
            download="Krishna-Kishore-Resume.pdf">
            Download
          </a>
        </div>
        {/* Phones and tablets show at most the first page of an embedded PDF, so
            they only get the buttons. Lazy loading skips the file while hidden. */}
        <div className="term-window overflow-hidden hidden md:[@media(hover:hover)]:block">
          <iframe
            className="block w-full h-[85vh]"
            src={`${RESUME_URL}#navpanes=0&view=FitH`}
            title="Krishna Kishore's resume"
            loading="lazy"
          />
        </div>
      </PageBody>
    </Page>
  </>
);

export default withPageTransition(ResumePage);
