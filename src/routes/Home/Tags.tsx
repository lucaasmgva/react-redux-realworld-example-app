interface TagsProps {
  onClickTag: (tag: string) => void;
  tags: string[];
}

const Tags = ({ onClickTag, tags }: TagsProps) => {
  if (tags.length) {
    return (
      <div className="tag-list">
        {tags.map(tag => (
          <button type="button" className="tag-default tag-pill" key={tag}
            onClick={() => onClickTag(tag)}>
            {tag}
          </button>
        ))}
      </div>
    );
  } else {
    return (
      <div>No tags available.</div>
    );
  }
};

export default Tags;
