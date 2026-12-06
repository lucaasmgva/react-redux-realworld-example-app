import Banner from './Banner';
import MainView from './MainView';
import React from 'react';
import Tags from './Tags';
import agent from '../../agent';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { articleKeys, tagKeys } from '../../queries';
import { withSession } from '../../session';

class HomeView extends React.Component {
  render() {
    return (
      <div className="home-page">

        <Banner token={this.props.token} appName="Conduit" />

        <div className="container page">
          <div className="row">
            <MainView
              articles={this.props.articles}
              articlesCount={this.props.articlesCount}
              currentPage={this.props.currentPage}
              onSetPage={this.props.onSetPage}
              onTabClick={this.props.onTabClick}
              tab={this.props.tab}
              tag={this.props.tag}
              token={this.props.token} />

            <div className="col-md-3">
              <div className="sidebar">

                <p>Popular Tags</p>

                <Tags
                  tags={this.props.tags}
                  onClickTag={this.props.onClickTag} />

              </div>
            </div>
          </div>
        </div>

      </div>
    );
  }
}

const Home = props => {
  const token = props.session.token;
  const [feed, setFeed] = React.useState(token ? 'feed' : 'all');
  const [tag, setTag] = React.useState(null);
  const [page, setPage] = React.useState(0);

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
  );
};

export default withSession(Home);
