import { Link } from 'react-router-dom';
import ListErrors from './ListErrors';
import React from 'react';
import agent from '../agent';
import { apiErrors } from '../errors';
import { withSession } from '../session';

class Register extends React.Component {
  constructor() {
    super();
    this.state = { email: '', errors: null, inProgress: false, password: '', username: '' };
    this.changeEmail = ev => this.setState({ email: ev.target.value });
    this.changePassword = ev => this.setState({ password: ev.target.value });
    this.changeUsername = ev => this.setState({ username: ev.target.value });
    this.submitForm = (username, email, password) => ev => {
      ev.preventDefault();
      this.setState({ errors: null, inProgress: true });
      agent.Auth.register(username, email, password).then(
        payload => {
          this.props.session.setUser(payload.user);
          this.props.navigate('/', { replace: true });
        },
        error => this.setState({ errors: apiErrors(error), inProgress: false })
      );
    }
  }

  render() {
    const email = this.state.email;
    const password = this.state.password;
    const username = this.state.username;

    return (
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

              <ListErrors errors={this.state.errors} />

              <form onSubmit={this.submitForm(username, email, password)}>
                <fieldset>

                  <fieldset className="form-group">
                    <input
                      className="form-control form-control-lg"
                      type="text"
                      placeholder="Username"
                    value={this.state.username}
                      onChange={this.changeUsername} />
                  </fieldset>

                  <fieldset className="form-group">
                    <input
                      className="form-control form-control-lg"
                      type="email"
                      placeholder="Email"
                    value={this.state.email}
                      onChange={this.changeEmail} />
                  </fieldset>

                  <fieldset className="form-group">
                    <input
                      className="form-control form-control-lg"
                      type="password"
                      placeholder="Password"
                    value={this.state.password}
                      onChange={this.changePassword} />
                  </fieldset>

                  <button
                    className="btn btn-lg btn-primary pull-xs-right"
                    type="submit"
                    disabled={this.state.inProgress}>
                    Sign up
                  </button>

                </fieldset>
              </form>
            </div>

          </div>
        </div>
      </div>
    );
  }
}

export default withSession(Register);
