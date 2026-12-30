interface ListPaginationProps {
  articlesCount: number;
  pageSize: number;
  currentPage: number;
  onSetPage: (page: number) => void;
}

const ListPagination = ({ articlesCount, pageSize, currentPage, onSetPage }: ListPaginationProps) => {
  if (articlesCount <= pageSize) {
    return null;
  }

  const pages = Math.ceil(articlesCount / pageSize);

  return (
    <nav aria-label="Article pages">
      <ul className="pagination">
        {Array.from({ length: pages }, (_, page) => (
          <li key={page} className={page === currentPage ? 'page-item active' : 'page-item'}>
            <button type="button" className="page-link" aria-label={`Page ${page + 1}`}
              aria-current={page === currentPage ? 'page' : undefined}
              onClick={() => onSetPage(page)}>
              {page + 1}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default ListPagination;
