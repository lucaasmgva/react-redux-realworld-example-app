import ArticleList from '../../components/ArticleList';
import type { ArticleListResponse } from '../../lib/api-schemas';
import type { UseQueryResult } from '@tanstack/react-query';
import { pageSize } from '../../lib/agent';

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
  articlesQuery: UseQueryResult<ArticleListResponse>;
  currentPage: number;
  onSetPage: (page: number) => void;
}

const YourFeedTab = ({ onTabClick, tab, token }: YourFeedTabProps) => {
  if (token) {
    return (
      <li className="nav-item">
        <button type="button" aria-pressed={tab === 'feed'}
            className={ tab === 'feed' ? 'nav-link active' : 'nav-link' }
            onClick={() => onTabClick('feed')}>
          Your Feed
        </button>
      </li>
    );
  }
  return null;
};

const GlobalFeedTab = ({ onTabClick, tab }: FeedTabProps) => {
  return (
    <li className="nav-item">
      <button type="button" aria-pressed={tab === 'all'}
        className={ tab === 'all' ? 'nav-link active' : 'nav-link' }
        onClick={() => onTabClick('all')}>
        Global Feed
      </button>
    </li>
  );
};

const TagFilterTab = ({ tag }: TagFilterTabProps) => {
  if (!tag) {
    return null;
  }

  return (
    <li className="nav-item">
      <span className="nav-link active" aria-current="true">
        <i className="ion-pound" aria-hidden="true"></i> {tag}
      </span>
    </li>
  );
};

const MainView = ({
  articlesQuery,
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
        query={articlesQuery}
        pageSize={pageSize.home}
        currentPage={currentPage}
        onSetPage={onSetPage} />
    </div>
  );
};

export default MainView;
