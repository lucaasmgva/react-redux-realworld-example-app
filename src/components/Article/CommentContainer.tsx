import CommentInput from './CommentInput';
import CommentList from './CommentList';
import ListErrors from '../ListErrors';
import { Link } from 'react-router';
import type { Comment, HttpErrorBody, User } from '../../lib/api-schemas';

interface CommentContainerProps {
  comments: Comment[];
  currentUser: User | null;
  errors?: HttpErrorBody['errors'] | null;
  onDelete: (commentId: number) => void;
  onSubmit: (body: string) => void;
}

const CommentContainer = ({
  comments,
  currentUser,
  errors,
  onDelete,
  onSubmit
}: CommentContainerProps) => {
  if (currentUser) {
    return (
      <div className="col-xs-12 col-md-8 offset-md-2">
        <div>
          <ListErrors errors={errors} />
          <CommentInput
            currentUser={currentUser}
            onSubmit={onSubmit} />
        </div>

        <CommentList
          comments={comments}
          currentUser={currentUser}
          onDelete={onDelete} />
      </div>
    );
  } else {
    return (
      <div className="col-xs-12 col-md-8 offset-md-2">
        <p>
          <Link to="/login">Sign in</Link>
          &nbsp;or&nbsp;
          <Link to="/register">sign up</Link>
          &nbsp;to add comments on this article.
        </p>

        <CommentList
          comments={comments}
          currentUser={currentUser}
          onDelete={onDelete} />
      </div>
    );
  }
};

export default CommentContainer;
