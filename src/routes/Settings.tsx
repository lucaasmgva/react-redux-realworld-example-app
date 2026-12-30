import { useActionState, useEffect } from 'react';
import agent from '../lib/agent';
import { apiErrors } from '../lib/errors';
import { useSession } from '../hooks/session';
import { useNavigate } from 'react-router';
import type { User } from '../lib/api-schemas';
import type { SessionValue } from '../hooks/session';

interface SettingsState {
  errors: ReturnType<typeof apiErrors>;
  user: User | null;
  generation: number;
}

interface SettingsFormProps {
  currentUser: User | null;
  session: SessionValue;
}

type UserUpdate = Parameters<typeof agent.Auth.save>[0];

const initialState: SettingsState = { errors: null, user: null, generation: 0 };

const optionalString = (formData: FormData, name: string): string | undefined => {
  const value = formData.get(name);
  return typeof value === 'string' && value ? value : undefined;
};

async function settingsAction(
  _prevState: SettingsState,
  formData: FormData
): Promise<SettingsState> {
  const image = optionalString(formData, 'image');
  const username = optionalString(formData, 'username');
  const bio = optionalString(formData, 'bio');
  const email = optionalString(formData, 'email');
  const password = optionalString(formData, 'password');

  const user: UserUpdate = {};
  if (image) user.image = image;
  if (username) user.username = username;
  if (bio) user.bio = bio;
  if (email) user.email = email;
  if (password) user.password = password;

  const generation = agent.getSessionGeneration();

  try {
    const payload = await agent.Auth.save(user);
    return { errors: null, user: payload.user, generation };
  } catch (error) {
    const errors = apiErrors(error);
    return { errors, user: null, generation };
  }
}

const SettingsForm = ({ currentUser, session }: SettingsFormProps) => {
  const [state, formAction, isPending] = useActionState(settingsAction, initialState);
  const updateUser = session.updateUser;

  useEffect(() => {
    if (state.user && state.generation === session.generation) {
      updateUser(state.user);
    }
  }, [state.user, state.generation, session.generation, updateUser]);

  return (
    <form action={formAction}>
      {state.errors && <div role="alert" className="sr-only">Could not update settings. Check the highlighted fields.</div>}
      <fieldset>

        <fieldset className="form-group">
          <input
            name="image"
            className={`form-control ${state.errors?.image ? 'is-invalid' : ''}`}
            type="text"
            aria-label="URL of profile picture" aria-invalid={Boolean(state.errors?.image)}
            placeholder="URL of profile picture"
            defaultValue={currentUser ? currentUser.image || '' : ''} />
          {state.errors?.image && (
            <div className="invalid-feedback">{state.errors.image.join(', ')}</div>
          )}
        </fieldset>

        <fieldset className="form-group">
          <input
            name="username"
            className={`form-control form-control-lg ${state.errors?.username ? 'is-invalid' : ''}`}
            type="text"
            aria-label="Username" aria-invalid={Boolean(state.errors?.username)}
            placeholder="Username"
            defaultValue={currentUser ? currentUser.username : ''} />
          {state.errors?.username && (
            <div className="invalid-feedback">{state.errors.username.join(', ')}</div>
          )}
        </fieldset>

        <fieldset className="form-group">
          <textarea
            name="bio"
            className={`form-control form-control-lg ${state.errors?.bio ? 'is-invalid' : ''}`}
            rows={8}
            aria-label="Short bio about you" aria-invalid={Boolean(state.errors?.bio)}
            placeholder="Short bio about you"
            defaultValue={currentUser ? currentUser.bio || '' : ''}>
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
            aria-label="Email" aria-invalid={Boolean(state.errors?.email)}
            placeholder="Email"
            defaultValue={currentUser ? currentUser.email : ''} />
          {state.errors?.email && (
            <div className="invalid-feedback">{state.errors.email.join(', ')}</div>
          )}
        </fieldset>

        <fieldset className="form-group">
          <input
            name="password"
            className={`form-control form-control-lg ${state.errors?.password ? 'is-invalid' : ''}`}
            type="password"
            aria-label="New Password" aria-invalid={Boolean(state.errors?.password)}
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
    void navigate('/', { replace: true });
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
