import ArticleList from '../../components/ArticleList';
import type { MouseEvent } from 'react';
import type { ArticleListItem } from '../../lib/api-schemas';

type FeedTab = 'feed' | 'all';

interface FeedTabProps {
  onTabClick: (tab: FeedTab) => void;
  tab: FeedTab | null;
}

interface YourFeedTabProps extends FeedTabProps {
  token: string | null;
}

interface TagFilterTabProps {
  tag: string | null;
}

interface MainViewProps extends YourFeedTabProps, TagFilterTabProps {
  articles?: ArticleListItem[];
  articlesCount?: number;
  currentPage: number;
  onSetPage: (page: number) => void;
}

const YourFeedTab = ({ onTabClick, tab, token }: YourFeedTabProps) => {
  if (token) {
    const clickHandler = (ev: MouseEvent<HTMLAnchorElement>) => {
      ev.preventDefault();
      onTabClick('feed');
    };

    return (
      <li className="nav-item">
        <a  href=""
            className={ tab === 'feed' ? 'nav-link active' : 'nav-link' }
            onClick={clickHandler}>
          Your Feed
        </a>
      </li>
    );
  }
  return null;
};

const GlobalFeedTab = ({ onTabClick, tab }: FeedTabProps) => {
  const clickHandler = (ev: MouseEvent<HTMLAnchorElement>) => {
    ev.preventDefault();
    onTabClick('all');
  };
  return (
    <li className="nav-item">
      <a
        href=""
        className={ tab === 'all' ? 'nav-link active' : 'nav-link' }
        onClick={clickHandler}>
        Global Feed
      </a>
    </li>
  );
};

const TagFilterTab = ({ tag }: TagFilterTabProps) => {
  if (!tag) {
    return null;
  }

  return (
    <li className="nav-item">
      <a href="" className="nav-link active">
        <i className="ion-pound"></i> {tag}
      </a>
    </li>
  );
};

const MainView = ({
  articles,
  articlesCount,
  currentPage,
  onSetPage,
  onTabClick,
  tab,
  tag,
  token
}: MainViewProps) => {
  return (
    <div className="col-md-9">
      <div className="feed-toggle">
        <ul className="nav nav-pills outline-active">

          <YourFeedTab
            token={token}
            tab={tab}
            onTabClick={onTabClick} />

          <GlobalFeedTab tab={tab} onTabClick={onTabClick} />

          <TagFilterTab tag={tag} />

        </ul>
      </div>

      <ArticleList
        articles={articles}
        articlesCount={articlesCount}
        currentPage={currentPage}
        onSetPage={onSetPage} />
    </div>
  );
};

export default MainView;
