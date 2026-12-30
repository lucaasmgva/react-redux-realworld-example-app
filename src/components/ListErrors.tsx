interface ListErrorsProps {
  errors?: Record<string, string[]> | null;
}

const ListErrors = ({ errors }: ListErrorsProps) => {
  if (errors) {
    return (
      <div role="alert">
        <ul className="error-messages" data-testid="error-messages">
        {
          Object.keys(errors).map(key => {
            return (
              <li key={key}>
                {key} {errors[key]}
              </li>
            );
          })
        }
        </ul>
      </div>
    );
  } else {
    return null;
  }
};

export default ListErrors;
