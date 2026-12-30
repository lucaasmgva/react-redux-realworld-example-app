import { Link, useNavigate } from 'react-router';
import ListErrors from '../components/ListErrors';
import React, { useActionState, useEffect } from 'react';
import agent from '../lib/agent';
import { apiErrors } from '../lib/errors';
import { PageTitle } from '../lib/title';
import { useSession } from '../hooks/session';
import type { User } from '../lib/api-schemas';

interface LoginState {
  errors: ReturnType<typeof apiErrors>;
  user: User | null;
}

const initialState: LoginState = { errors: null, user: null };

async function loginAction(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const email = formData.get('email');
  const password = formData.get('password');
  if (typeof email !== 'string' || typeof password !== 'string') {
    return { errors: { error: ['Invalid form submission'] }, user: null };
  }

  try {
    const payload = await agent.Auth.login(email, password);
    return { errors: null, user: payload.user };
  } catch (error) {
    const errors = apiErrors(error);
    return { errors, user: null };
  }
}

const Login = () => {
  const navigate = useNavigate();
  const session = useSession();
  const setUser = session.setUser;
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  useEffect(() => {
    if (state.user) {
      setUser(state.user);
      void navigate('/', { replace: true });
    }
  }, [state.user, setUser, navigate]);

  return (
    <>
      <PageTitle path="/login" />
      <div className="auth-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-6 offset-md-3 col-xs-12">
            <h1 className="text-xs-center">Sign In</h1>
            <p className="text-xs-center">
              <Link to="/register">
                Need an account?
              </Link>
            </p>
            {state.errors && <ListErrors errors={state.errors} />}
            <form action={formAction}>
              <fieldset>
                <fieldset className="form-group">
                  <input
                    name="email"
                    className={`form-control form-control-lg ${state.errors?.email ? 'is-invalid' : ''}`}
                    type="email"
                    aria-label="Email" aria-invalid={Boolean(state.errors?.email)}
                    placeholder="Email"
                    required />
                  {state.errors?.email && (
                    <div className="invalid-feedback">{state.errors.email.join(', ')}</div>
                  )}
                </fieldset>
                <fieldset className="form-group">
                  <input
                    name="password"
                    className={`form-control form-control-lg ${state.errors?.password ? 'is-invalid' : ''}`}
                    type="password"
                    aria-label="Password" aria-invalid={Boolean(state.errors?.password)}
                    placeholder="Password"
                    required />
                  {state.errors?.password && (
                    <div className="invalid-feedback">{state.errors.password.join(', ')}</div>
                  )}
                </fieldset>
                <button
                  className="btn btn-lg btn-primary pull-xs-right"
                  type="submit"
                  disabled={isPending}>
                  Sign in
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

export default Login;
