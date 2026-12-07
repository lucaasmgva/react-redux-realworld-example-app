import type { MouseEvent } from 'react';

interface TagsProps {
  onClickTag: (tag: string) => void;
  tags?: string[];
}

const Tags = ({ onClickTag, tags }: TagsProps) => {
  if (tags) {
    return (
      <div className="tag-list">
        {
          tags.map(tag => {
            const handleClick = (ev: MouseEvent<HTMLAnchorElement>) => {
              ev.preventDefault();
              onClickTag(tag);
            };

            return (
              <a
                href=""
                className="tag-default tag-pill"
                key={tag}
                onClick={handleClick}>
                {tag}
              </a>
            );
          })
        }
      </div>
    );
  } else {
    return (
      <div>Loading Tags...</div>
    );
  }
};

export default Tags;
