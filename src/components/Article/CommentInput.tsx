import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import type { User } from '../../lib/api-schemas';

interface CommentInputProps {
  currentUser: User;
  onSubmit: (body: string) => void;
}

const CommentInput = ({ currentUser, onSubmit }: CommentInputProps) => {
  const [body, setBody] = useState('');

  const createComment = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    onSubmit(body);
    setBody('');
  };

  const changeBody = (ev: ChangeEvent<HTMLTextAreaElement>) => {
    setBody(ev.target.value);
  };

  return (
    <form className="card comment-form" onSubmit={createComment}>
      <div className="card-block">
        <textarea className="form-control"
          aria-label="Write a comment"
          placeholder="Write a comment..."
          value={body}
          onChange={changeBody}
          rows={3}>
        </textarea>
      </div>
      <div className="card-footer">
        <img
          src={currentUser.image ?? undefined}
          className="comment-author-img"
          alt={currentUser.username} />
        <button
          className="btn btn-sm btn-primary"
          type="submit">
          Post Comment
        </button>
      </div>
    </form>
  );
};

export default CommentInput;
