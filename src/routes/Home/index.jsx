import Banner from './Banner';
import MainView from './MainView';
import React, { useState } from 'react';
import Tags from './Tags';
import agent from '../../lib/agent';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { articleKeys, tagKeys } from '../../lib/queries';
import { PageTitle } from '../../lib/title';
import { useSession } from '../../hooks/session';

const HomeView = props => (
  <div className="home-page">

    <Banner token={props.token} appName="Conduit" />

    <div className="container page">
      <div className="row">
        <MainView
          articles={props.articles}
          articlesCount={props.articlesCount}
          currentPage={props.currentPage}
          onSetPage={props.onSetPage}
          onTabClick={props.onTabClick}
          tab={props.tab}
          tag={props.tag}
          token={props.token} />

        <div className="col-md-3">
          <div className="sidebar">

            <p>Popular Tags</p>

            <Tags
              tags={props.tags}
              onClickTag={props.onClickTag} />

          </div>
        </div>
      </div>
    </div>

  </div>
);

const Home = () => {
  const session = useSession();
  const token = session.token;
  const [feed, setFeed] = useState(token ? 'feed' : 'all');
  const [tag, setTag] = useState(null);
  const [page, setPage] = useState(0);

  const tagsQuery = useQuery({
    queryKey: tagKeys.all,
    queryFn: agent.Tags.getAll
  });

  const articlesQuery = useQuery({
    queryKey: articleKeys.list(feed, tag, page),
    queryFn: () => {
      if (feed === 'feed') {
        return agent.Articles.feed();
      }
      if (feed === 'tag') {
        return agent.Articles.byTag(tag, page);
      }
      return agent.Articles.all(page);
    },
    placeholderData: keepPreviousData
  });

  const changeFeed = nextFeed => {
    setFeed(nextFeed);
    setTag(null);
    setPage(0);
  };

  const filterByTag = nextTag => {
    setFeed('tag');
    setTag(nextTag);
    setPage(0);
  };

  const articlesPayload = articlesQuery.data || {};

  return (
    <>
      <PageTitle path="/" />
      <HomeView
      articles={articlesPayload.articles}
      articlesCount={articlesPayload.articlesCount}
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
