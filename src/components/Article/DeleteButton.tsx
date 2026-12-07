interface DeleteButtonProps {
  commentId: number;
  onClick: (commentId: number) => void;
  show: boolean;
}

const DeleteButton = ({ commentId, onClick, show }: DeleteButtonProps) => {
  const del = () => {
    onClick(commentId);
  };

  if (show) {
    return (
      <span className="mod-options">
        <button
          aria-label="Delete comment"
          className="comment-delete-button"
          onClick={del}
          type="button">
          <i aria-hidden="true" className="ion-trash-a"></i>
        </button>
      </span>
    );
  }
  return null;
};

export default DeleteButton;
