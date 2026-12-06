import ListErrors from '../components/ListErrors';
import React, { useCallback, useState } from 'react';
import agent from '../lib/agent';
import { apiErrors } from '../lib/errors';
import { useSession } from '../hooks/session';
import { useNavigate } from 'react-router';

const SettingsForm = props => {
  const [image, setImage] = useState(props.currentUser ? props.currentUser.image || '' : '');
  const [username, setUsername] = useState(props.currentUser ? props.currentUser.username : '');
  const [bio, setBio] = useState(props.currentUser ? props.currentUser.bio : '');
  const [email, setEmail] = useState(props.currentUser ? props.currentUser.email : '');
  const [password, setPassword] = useState('');
  const [inProgress, setInProgress] = useState(false);

  const updateState = field => ev => {
    const value = ev.target.value;
    if (field === 'image') setImage(value);
    else if (field === 'username') setUsername(value);
    else if (field === 'bio') setBio(value);
    else if (field === 'email') setEmail(value);
    else if (field === 'password') setPassword(value);
  };

  const submitForm = ev => {
    ev.preventDefault();

    const user = { image, username, bio, email, password };
    if (!user.password) {
      delete user.password;
    }

    setInProgress(true);
    props.onSubmitForm(user).then(
      () => setInProgress(false),
      () => setInProgress(false)
    );
  };

  return (
    <form onSubmit={submitForm}>
      <fieldset>

        <fieldset className="form-group">
          <input
            className="form-control"
            type="text"
            placeholder="URL of profile picture"
            value={image}
            onChange={updateState('image')} />
        </fieldset>

        <fieldset className="form-group">
          <input
            className="form-control form-control-lg"
            type="text"
            placeholder="Username"
            value={username}
            onChange={updateState('username')} />
        </fieldset>

        <fieldset className="form-group">
          <textarea
            className="form-control form-control-lg"
            rows="8"
            placeholder="Short bio about you"
            value={bio}
            onChange={updateState('bio')}>
          </textarea>
        </fieldset>

        <fieldset className="form-group">
          <input
            className="form-control form-control-lg"
            type="email"
            placeholder="Email"
            value={email}
            onChange={updateState('email')} />
        </fieldset>

        <fieldset className="form-group">
          <input
            className="form-control form-control-lg"
            type="password"
            placeholder="New Password"
            value={password}
            onChange={updateState('password')} />
        </fieldset>

        <button
          className="btn btn-lg btn-primary pull-xs-right"
          type="submit"
          disabled={inProgress}>
          Update Settings
        </button>

      </fieldset>
    </form>
  );
};

const Settings = () => {
  const navigate = useNavigate();
  const session = useSession();
  const [errors, setErrors] = useState(null);

  const logout = () => {
    session.logout();
    navigate('/', { replace: true });
  };

  const save = user => agent.Auth.save(user).then(
    payload => {
      session.updateUser(payload.user);
      navigate('/', { replace: true });
      return payload;
    },
    error => {
      setErrors(apiErrors(error));
      return Promise.reject(error);
    }
  );

  const currentUser = session.currentUser;
  return (
    <div className="settings-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-6 offset-md-3 col-xs-12">

            <h1 className="text-xs-center">Your Settings</h1>

            <ListErrors errors={errors}></ListErrors>

            <SettingsForm
              currentUser={currentUser}
              onSubmitForm={save} />

            <hr />

            <button
              className="btn btn-outline-danger"
              onClick={logout}>
              Or click here to logout.
            </button>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
