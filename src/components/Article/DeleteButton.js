import React from 'react';

const DeleteButton = props => {
  const del = () => {
    props.onClick(props.commentId);
  };

  if (props.show) {
    return (
      <span className="mod-options">
        <i className="ion-trash-a" onClick={del}></i>
      </span>
    );
  }
  return null;
};

export default DeleteButton;
