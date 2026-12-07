import Banner from './Banner';
import MainView from './MainView';
import { useState } from 'react';
import Tags from './Tags';
import agent from '../../lib/agent';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { articleKeys, tagKeys } from '../../lib/queries';
import { PageTitle } from '../../lib/title';
import { useSession } from '../../hooks/session';
import type { ArticleListItem } from '../../lib/api-schemas';

type Feed = 'feed' | 'all' | 'tag';
type FeedTab = Exclude<Feed, 'tag'>;

interface HomeViewProps {
  articles?: ArticleListItem[];
  articlesCount?: number;
  currentPage: number;
  onClickTag: (tag: string) => void;
  onSetPage: (page: number) => void;
  onTabClick: (feed: FeedTab) => void;
  tab: FeedTab | null;
  tag: string | null;
  tags?: string[];
  token: string | null;
}

const HomeView = ({
  articles,
  articlesCount,
  currentPage,
  onClickTag,
  onSetPage,
  onTabClick,
  tab,
  tag,
  tags,
  token
}: HomeViewProps) => (
  <div className="home-page">

    <Banner token={token} appName="Conduit" />

    <div className="container page">
      <div className="row">
        <MainView
          articles={articles}
          articlesCount={articlesCount}
          currentPage={currentPage}
          onSetPage={onSetPage}
          onTabClick={onTabClick}
          tab={tab}
          tag={tag}
          token={token} />

        <div className="col-md-3">
          <div className="sidebar">

            <p>Popular Tags</p>

            <Tags
              tags={tags}
              onClickTag={onClickTag} />

          </div>
        </div>
      </div>
    </div>

  </div>
);

const Home = () => {
  const session = useSession();
  const token = session.token;
  const [feed, setFeed] = useState<Feed>(token ? 'feed' : 'all');
  const [tag, setTag] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const tagsQuery = useQuery({
    queryKey: tagKeys.all,
    queryFn: ({ signal }) => agent.Tags.getAll(signal)
  });

  const articlesQuery = useQuery({
    queryKey: articleKeys.list(feed, tag, page),
    queryFn: async ({ signal }) => {
      if (feed === 'feed') {
        return agent.Articles.feed(signal);
      }
      if (feed === 'tag') {
        return agent.Articles.byTag(tag!, page, signal);
      }
      return agent.Articles.all(page, signal);
    },
    placeholderData: keepPreviousData,
    enabled: feed !== 'tag' || tag !== null
  });

  const changeFeed = (nextFeed: FeedTab) => {
    setFeed(nextFeed);
    setTag(null);
    setPage(0);
  };

  const filterByTag = (nextTag: string) => {
    setFeed('tag');
    setTag(nextTag);
    setPage(0);
  };

  return (
    <>
      <PageTitle path="/" />
      <HomeView
      articles={articlesQuery.data?.articles}
      articlesCount={articlesQuery.data?.articlesCount}
      currentPage={page}
      onClickTag={filterByTag}
      onSetPage={setPage}
      onTabClick={changeFeed}
      tab={feed === 'tag' ? null : feed}
      tag={tag}
      tags={tagsQuery.data && tagsQuery.data.tags}
      token={token} />
    </>
  );
};

export default Home;
