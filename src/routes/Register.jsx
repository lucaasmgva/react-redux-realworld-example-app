import { Link, useNavigate } from 'react-router';
import ListErrors from '../components/ListErrors';
import React, { useState } from 'react';
import agent from '../lib/agent';
import { apiErrors } from '../lib/errors';
import { PageTitle } from '../lib/title';
import { useSession } from '../hooks/session';

const Register = () => {
  const navigate = useNavigate();
  const session = useSession();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inProgress, setInProgress] = useState(false);
  const [errors, setErrors] = useState(null);

  const changeUsername = ev => setUsername(ev.target.value);
  const changeEmail = ev => setEmail(ev.target.value);
  const changePassword = ev => setPassword(ev.target.value);
  const submitForm = ev => {
    ev.preventDefault();
    setErrors(null);
    setInProgress(true);
    agent.Auth.register(username, email, password).then(
      payload => {
        session.setUser(payload.user);
        navigate('/', { replace: true });
      },
      error => {
        setErrors(apiErrors(error));
        setInProgress(false);
      }
    );
  };

  return (
    <>
      <PageTitle path="/register" />
      <div className="auth-page">
      <div className="container page">
        <div className="row">

          <div className="col-md-6 offset-md-3 col-xs-12">
            <h1 className="text-xs-center">Sign Up</h1>
            <p className="text-xs-center">
              <Link to="/login">
                Have an account?
              </Link>
            </p>

            <ListErrors errors={errors} />

            <form onSubmit={submitForm}>
              <fieldset>

                <fieldset className="form-group">
                  <input
                    className="form-control form-control-lg"
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={changeUsername} />
                </fieldset>

                <fieldset className="form-group">
                  <input
                    className="form-control form-control-lg"
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={changeEmail} />
                </fieldset>

                <fieldset className="form-group">
                  <input
                    className="form-control form-control-lg"
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={changePassword} />
                </fieldset>

                <button
                  className="btn btn-lg btn-primary pull-xs-right"
                  type="submit"
                  disabled={inProgress}>
                  Sign up
                </button>

              </fieldset>
            </form>
          </div>

        </div>
      </div>
    </div>
    </>
  );
};

export default Register;
