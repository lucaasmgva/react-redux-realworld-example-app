import type { MouseEvent } from 'react';

interface ListPaginationProps {
  articlesCount: number;
  currentPage: number;
  onSetPage: (page: number) => void;
}

const ListPagination = ({ articlesCount, currentPage, onSetPage }: ListPaginationProps) => {
  if (articlesCount <= 10) {
    return null;
  }

  const range: number[] = [];
  for (let i = 0; i < Math.ceil(articlesCount / 10); ++i) {
    range.push(i);
  }

  const setPage = (page: number) => {
    onSetPage(page);
  };

  return (
    <nav>
      <ul className="pagination">

        {
          range.map(v => {
            const isCurrent = v === currentPage;
            const onClick = (ev: MouseEvent<HTMLLIElement>) => {
              ev.preventDefault();
              setPage(v);
            };
            return (
              <li
                className={ isCurrent ? 'page-item active' : 'page-item' }
                onClick={onClick}
                key={v.toString()}>

                <a className="page-link" href="">{v + 1}</a>

              </li>
            );
          })
        }

      </ul>
    </nav>
  );
};

export default ListPagination;
