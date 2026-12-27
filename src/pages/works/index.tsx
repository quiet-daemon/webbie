import { motion, type Variants } from 'framer-motion';
import { GetStaticPropsResult } from 'next';
import Head from 'next/head';
import React from 'react';

import withPageTransition from '../../components/hoc/with-page-transition';
import Page from '../../components/page/Page';
import PageBody from '../../components/page-body/PageBody';
import PageHeader from '../../components/page-header/PageHeader';
import { formatDate } from '../../lib';
import { getPinnedProjects } from '../../lib/github';
import { Post } from '../../models/Post';
import WorksList, {
  Works
} from '../../works/components/works-list/WorksList.component';
import WorksSlider, {
  WorkSliderItem
} from '../../works/components/works-slider/WorksSlider';
import { getPosts } from '../api/posts';

/**
 * Animtion variations for the slider container.
 */
const sliderContainerVariants: Variants = {
  initial: {
    opacity: 0,
    transform: 'translateY(100%)'
  },
  enter: {
    opacity: 1,
    transform: 'translateY(0px)',
    transition: {
      when: 'beforeChildren',
      delay: 0.6,
      duration: 1,
      ease: 'easeOut'
    }
  }
};

/**
 * Props for {@link WorksPage}.
 */
interface WorksPageProps {
  projects: Works[];
  posts: Works[];
}

const LATEST_POSTS_COUNT = 5;

const TUTORIALS_URL = 'https://quiet-daemon.github.io/tech-tutorials';

/**
 * Entry points into the tutorial library.
 */
const tutorials: Works[] = [
  {
    name: '.NET & C# Tutorials',
    url: `${TUTORIALS_URL}/`,
    description:
      'A free course written from scratch, from the fundamentals to Azure. Three case studies (e-commerce, banking and a library) grow across every module.',
    meta: ['393 lessons', '18 modules', '.NET 10 / C# 14']
  },
  {
    name: 'New to C#? Start here',
    url: `${TUTORIALS_URL}/00-orientation/00-01-how-to-use-this-series/`,
    description: 'How the series works and how to set up .NET 10.'
  },
  {
    name: 'ASP.NET Core',
    url: `${TUTORIALS_URL}/10-aspnetcore/10-01-introduction-to-aspnetcore/`,
    description:
      'Minimal APIs, controllers, middleware, dependency injection and background services.',
    meta: ['22 lessons']
  },
  {
    name: 'Azure for .NET Developers',
    url: `${TUTORIALS_URL}/16-azure-for-dotnet-developers/16-01-introduction-to-azure-for-dotnet/`,
    description: 'Taking the same case studies to the cloud.'
  }
];

export const getStaticProps = async (): Promise<
  GetStaticPropsResult<WorksPageProps>
> => {
  const [projects, posts] = await Promise.all([
    getPinnedProjects(),
    getPosts({ per_page: String(LATEST_POSTS_COUNT) }).catch((e): Post[] => {
      console.error('Error while fetching posts for works: ', e);
      return [];
    })
  ]);

  return {
    props: {
      projects: projects.map(({ name, url, description, language, stars }) => ({
        name,
        url,
        description,
        meta: [language, stars > 0 && `★ ${stars}`].filter(Boolean) as string[]
      })),
      posts: posts.map((post) => ({
        name: post.title,
        url: `/posts/${post.id}/${post.slug}`,
        description: post.description,
        meta: [formatDate(post.published_timestamp)]
      }))
    },
    revalidate: 300
  };
};

/**
 * Represents the works page of the application.
 */
const WorksPage: React.FC<WorksPageProps> = ({ projects, posts }) => {
  const worksSliderItems: WorkSliderItem[] = [
    {
      title: 'Open Source',
      component: WorksList,
      props: {
        title: 'Open Source',
        description:
          'I love doing open source stuff in my spare time. These are the projects I have pinned on GitHub.',
        works: projects
      }
    },
    {
      title: 'Learning',
      component: WorksList,
      props: {
        title: 'Learning',
        description:
          'Most of what I build is meant to help people learn. These are the tutorials I have written.',
        works: tutorials
      }
    },
    {
      title: 'Blogs',
      component: WorksList,
      props: {
        title: 'Blogs',
        description:
          'I write about architecture, Azure and .NET on DEV.to, and everything I publish there shows up on this site too. These are the latest ones.',
        works: [
          ...posts,
          {
            name: 'More on DEV.to',
            url: `https://dev.to/${process.env.NEXT_PUBLIC_DEV_TO_USERNAME || 'quiet-daemon'}`,
            description: 'All my articles, and the place to leave a comment.'
          },
          {
            name: 'Blue Shirt Developer',
            url: 'https://blueshirtdeveloper.wordpress.com/',
            description: 'My first blog, on WordPress.'
          }
        ]
      }
    }
  ];

  return (
    <Page>
      <Head>
        <title>Works - Things I&apos;ve done.</title>

        <meta property="og:title" content="Works - Things I've done." />
        <meta property="og:type" content="website" />
        <meta
          property="og:url"
          content={`${process.env.NEXT_PUBLIC_FRONT_END_DOMAIN}/works`}
        />

        <meta name="twitter:title" content="Works - Things I've done." />
        <meta
          name="twitter:description"
          content="These are some of the stuff I have done over the years."
        />
      </Head>
      <PageHeader
        title="Works"
        description="These are some of the activities I have done over the years. I love to program and at the same time I love to experiment new languages as well. So it'll be kinda all over the place."
      />
      <PageBody>
        <motion.div variants={sliderContainerVariants} className="mt-32">
          <WorksSlider items={worksSliderItems} />
        </motion.div>
      </PageBody>
    </Page>
  );
};

export default withPageTransition(WorksPage);
