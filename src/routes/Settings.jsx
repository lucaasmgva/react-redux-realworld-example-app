import React, { useActionState, useEffect } from 'react';
import agent from '../lib/agent';
import { apiErrors } from '../lib/errors';
import { useSession } from '../hooks/session';
import { useNavigate } from 'react-router';

async function settingsAction(prevState, formData) {
  const image = formData.get('image') || undefined;
  const username = formData.get('username') || undefined;
  const bio = formData.get('bio') || undefined;
  const email = formData.get('email') || undefined;
  const password = formData.get('password') || undefined;

  const user = {};
  if (image) user.image = image;
  if (username) user.username = username;
  if (bio) user.bio = bio;
  if (email) user.email = email;
  if (password) user.password = password;

  try {
    const payload = await agent.Auth.save(user);
    return { errors: null, user: payload.user };
  } catch (error) {
    const errors = apiErrors(error);
    return { errors, user: null };
  }
}

const SettingsForm = props => {
  const [state, formAction, isPending] = useActionState(settingsAction, { errors: null, user: null });

  useEffect(() => {
    if (state.user) {
      props.session.updateUser(state.user);
    }
  }, [state.user, props.session]);

  return (
    <form action={formAction}>
      <fieldset>

        <fieldset className="form-group">
          <input
            name="image"
            className={`form-control ${state.errors?.image ? 'is-invalid' : ''}`}
            type="text"
            placeholder="URL of profile picture"
            defaultValue={props.currentUser ? props.currentUser.image || '' : ''} />
          {state.errors?.image && (
            <div className="invalid-feedback">{state.errors.image.join(', ')}</div>
          )}
        </fieldset>

        <fieldset className="form-group">
          <input
            name="username"
            className={`form-control form-control-lg ${state.errors?.username ? 'is-invalid' : ''}`}
            type="text"
            placeholder="Username"
            defaultValue={props.currentUser ? props.currentUser.username : ''} />
          {state.errors?.username && (
            <div className="invalid-feedback">{state.errors.username.join(', ')}</div>
          )}
        </fieldset>

        <fieldset className="form-group">
          <textarea
            name="bio"
            className={`form-control form-control-lg ${state.errors?.bio ? 'is-invalid' : ''}`}
            rows="8"
            placeholder="Short bio about you"
            defaultValue={props.currentUser ? props.currentUser.bio : ''}>
          </textarea>
          {state.errors?.bio && (
            <div className="invalid-feedback">{state.errors.bio.join(', ')}</div>
          )}
        </fieldset>

        <fieldset className="form-group">
          <input
            name="email"
            className={`form-control form-control-lg ${state.errors?.email ? 'is-invalid' : ''}`}
            type="email"
            placeholder="Email"
            defaultValue={props.currentUser ? props.currentUser.email : ''} />
          {state.errors?.email && (
            <div className="invalid-feedback">{state.errors.email.join(', ')}</div>
          )}
        </fieldset>

        <fieldset className="form-group">
          <input
            name="password"
            className={`form-control form-control-lg ${state.errors?.password ? 'is-invalid' : ''}`}
            type="password"
            placeholder="New Password" />
          {state.errors?.password && (
            <div className="invalid-feedback">{state.errors.password.join(', ')}</div>
          )}
        </fieldset>

        <button
          className="btn btn-lg btn-primary pull-xs-right"
          type="submit"
          disabled={isPending}>
          Update Settings
        </button>

      </fieldset>
    </form>
  );
};

const Settings = () => {
  const navigate = useNavigate();
  const session = useSession();

  const logout = () => {
    session.logout();
    navigate('/', { replace: true });
  };

  const currentUser = session.currentUser;
  return (
    <div className="settings-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-6 offset-md-3 col-xs-12">

            <h1 className="text-xs-center">Your Settings</h1>

            <SettingsForm
              currentUser={currentUser}
              session={session} />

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
