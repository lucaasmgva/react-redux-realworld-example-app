import Comment from './Comment';

const CommentList = props => {
  return (
    <div>
      {
        props.comments.map(comment => {
          return (
            <Comment
              comment={comment}
              currentUser={props.currentUser}
              onDelete={props.onDelete}
              key={comment.id} />
          );
        })
      }
    </div>
  );
};

export default CommentList;
