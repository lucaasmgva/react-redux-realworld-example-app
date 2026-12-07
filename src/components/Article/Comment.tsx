import DeleteButton from './DeleteButton';
import { Link } from 'react-router';
import type { Comment as CommentModel, User } from '../../lib/api-schemas';

interface CommentProps {
  comment: CommentModel;
  currentUser: User | null;
  onDelete: (commentId: number) => void;
}

const Comment = ({ comment, currentUser, onDelete }: CommentProps) => {
  const show = Boolean(currentUser &&
    currentUser.username === comment.author.username);
  return (
    <div className="card">
      <div className="card-block">
        <p className="card-text">{comment.body}</p>
      </div>
      <div className="card-footer">
        <Link
          to={`/@${comment.author.username}`}
          className="comment-author">
          <img
            src={comment.author.image ?? undefined}
            className="comment-author-img"
            alt={comment.author.username} />
        </Link>
        &nbsp;
        <Link
          to={`/@${comment.author.username}`}
          className="comment-author">
          {comment.author.username}
        </Link>
        <span className="date-posted">
          {new Date(comment.createdAt).toDateString()}
        </span>
        <DeleteButton
          show={show}
          commentId={comment.id}
          onClick={onDelete} />
      </div>
    </div>
  );
};

export default Comment;
