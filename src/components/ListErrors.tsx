interface ListErrorsProps {
  errors?: Record<string, string[]> | null;
}

const ListErrors = ({ errors }: ListErrorsProps) => {
  if (errors) {
    return (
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
    );
  } else {
    return null;
  }
};

export default ListErrors;
