import Comment from './Comment';
import type { Comment as CommentModel, User } from '../../lib/api-schemas';

interface CommentListProps {
  comments: CommentModel[];
  currentUser: User | null;
  onDelete: (commentId: number) => void;
}

const CommentList = ({ comments, currentUser, onDelete }: CommentListProps) => {
  return (
    <div>
      {
        comments.map(comment => {
          return (
            <Comment
              comment={comment}
              currentUser={currentUser}
              onDelete={onDelete}
              key={comment.id} />
          );
        })
      }
    </div>
  );
};

export default CommentList;
