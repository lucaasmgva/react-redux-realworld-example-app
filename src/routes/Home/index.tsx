import Banner from './Banner';
import MainView from './MainView';
import { useState } from 'react';
import Tags from './Tags';
import agent from '../../lib/agent';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { QueryStatus } from '../../components/QueryStatus';
import { articleKeys, tagKeys } from '../../lib/queries';
import { PageTitle } from '../../lib/title';
import { useSession } from '../../hooks/session';
import type { ArticleListResponse, TagsResponse } from '../../lib/api-schemas';

type Feed = 'feed' | 'all' | 'tag';
type FeedTab = Exclude<Feed, 'tag'>;

interface HomeViewProps {
  articlesQuery: UseQueryResult<ArticleListResponse>;
  currentPage: number;
  onClickTag: (tag: string) => void;
  onSetPage: (page: number) => void;
  onTabClick: (feed: FeedTab) => void;
  tab: FeedTab | null;
  tag: string | null;
  tagsQuery: UseQueryResult<TagsResponse>;
  token: string | null;
}

const HomeView = ({
  articlesQuery,
  currentPage,
  onClickTag,
  onSetPage,
  onTabClick,
  tab,
  tag,
  tagsQuery,
  token
}: HomeViewProps) => (
  <div className="home-page">

    <Banner token={token} appName="Conduit" />

    <div className="container page">
      <div className="row">
        <MainView
          articlesQuery={articlesQuery}
          currentPage={currentPage}
          onSetPage={onSetPage}
          onTabClick={onTabClick}
          tab={tab}
          tag={tag}
          token={token} />

        <div className="col-md-3">
          <div className="sidebar">

            <p>Popular Tags</p>

            <QueryStatus query={tagsQuery} resource="tags" />
            {tagsQuery.data && <Tags tags={tagsQuery.data.tags} onClickTag={onClickTag} />}

          </div>
        </div>
      </div>
    </div>

  </div>
);

const Home = () => {
  const session = useSession();
  return <SessionHome key={session.generation} token={session.token} username={session.currentUser?.username ?? null} />;
};

const SessionHome = ({ token, username }: { token: string | null; username: string | null }) => {
  const [feed, setFeed] = useState<Feed>(token ? 'feed' : 'all');
  const [tag, setTag] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const tagsQuery = useQuery({
    queryKey: tagKeys.all,
    queryFn: ({ signal }) => agent.Tags.getAll(signal)
  });

  const articlesQuery = useQuery({
    queryKey: articleKeys.list(feed, feed === 'feed' ? username : tag, page),
    queryFn: async ({ signal }) => {
      if (feed === 'feed') {
        return agent.Articles.feed(page, signal);
      }
      if (feed === 'tag') {
        return agent.Articles.byTag(tag!, page, signal);
      }
      return agent.Articles.all(page, signal);
    },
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
      articlesQuery={articlesQuery}
      currentPage={page}
      onClickTag={filterByTag}
      onSetPage={setPage}
      onTabClick={changeFeed}
      tab={feed === 'tag' ? null : feed}
      tag={tag}
      tagsQuery={tagsQuery}
      token={token} />
    </>
  );
};

export default Home;
