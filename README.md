# ![React + Redux Example App](project-logo.png)

This fork documents an incremental migration of the original React and Redux
Conduit application to a modern stack. The application behavior is the
specification: the Playwright suite added in the first milestone must continue
to pass unchanged throughout the migration.

Migration measurements and phase notes are recorded in
[`docs/migration-log.md`](docs/migration-log.md).

[![RealWorld Frontend](https://img.shields.io/badge/realworld-frontend-%23783578.svg)](http://realworld.io)

> ### React + Redux codebase containing real world examples (CRUD, auth, advanced patterns, etc) that adheres to the [RealWorld](https://github.com/gothinkster/realworld-example-apps) spec and API.

<a href="https://stackblitz.com/edit/react-redux-realworld" target="_blank"><img width="187" src="https://github.com/gothinkster/realworld/blob/master/media/edit_on_blitz.png?raw=true" /></a>&nbsp;&nbsp;<a href="https://thinkster.io/tutorials/build-a-real-world-react-redux-application" target="_blank"><img width="384" src="https://raw.githubusercontent.com/gothinkster/realworld/master/media/learn-btn-hr.png" /></a>

### [Demo](https://react-redux.realworld.io)&nbsp;&nbsp;&nbsp;&nbsp;[RealWorld](https://github.com/gothinkster/realworld)

Originally created for this [GH issue](https://github.com/reactjs/redux/issues/1353). The codebase is now feature complete; please submit bug fixes via pull requests & feedback via issues.

We also have notes in [**our wiki**](https://github.com/gothinkster/react-redux-realworld-example-app/wiki) about how the various patterns used in this codebase and how they work (thanks [@thejmazz](https://github.com/thejmazz)!)


## Getting started

You can view a live demo over at https://react-redux.realworld.io/

To get the frontend running locally:

- Clone this repo
- `npm ci` to install the locked dependencies
- `npm start` to start the legacy development server when using a compatible
  historical Node.js version

Local web server will use port 4100 instead of standard React's port 3000 to prevent conflicts with some backends like Node or Rails. You can configure port in scripts section of `package.json`: we use [cross-env](https://github.com/kentcdodds/cross-env) to set environment variable PORT for React scripts, this is Windows-compatible way of setting environment variables.
 
Alternatively, you can add `.env` file in the root folder of project to set environment variables (use PORT to change webserver's port). This file will be ignored by git, so it is suitable for API keys and other sensitive stuff. Refer to [dotenv](https://github.com/motdotla/dotenv) and [React](https://github.com/facebookincubator/create-react-app/blob/master/packages/react-scripts/template/README.md#adding-development-environment-variables-in-env) documentation for more details. Also, please remove setting variable via script section of `package.json` - `dotenv` never override variables if they are already set.  

### Making requests to the backend API

The default public API is `https://api.realworld.show/api`. Override it at
build time with `REACT_APP_API_URL`; see `.env.example`.

The source code for the backend server (available for Node, Rails and Django) can be found in the [main RealWorld repo](https://github.com/gothinkster/realworld).

For example:

```dotenv
REACT_APP_API_URL=http://localhost:3000/api
```

### Behavior tests

Install Chromium once and run the legacy behavior suite:

```bash
npx playwright install chromium
npm run e2e
```

The command builds the legacy application and serves the production bundle on
port 4100. This avoids the obsolete Create React App development server, which
does not start on Node.js 26 because one of its dependencies uses the removed
`http_parser` binding.


## Functionality overview

The example application is a social blogging site (i.e. a Medium.com clone) called "Conduit". It uses a custom API for all requests, including authentication. You can view a live demo over at https://redux.productionready.io/

**General functionality:**

- Authenticate users via JWT (login/signup pages + logout button on settings page)
- CRU* users (sign up & settings page - no deleting required)
- CRUD Articles
- CR*D Comments on articles (no updating required)
- GET and display paginated lists of articles
- Favorite articles
- Follow other users

**The general page breakdown looks like this:**

- Home page (URL: /#/ )
    - List of tags
    - List of articles pulled from either Feed, Global, or by Tag
    - Pagination for list of articles
- Sign in/Sign up pages (URL: /#/login, /#/register )
    - Use JWT (store the token in localStorage)
- Settings page (URL: /#/settings )
- Editor page to create/edit articles (URL: /#/editor, /#/editor/article-slug-here )
- Article page (URL: /#/article/article-slug-here )
    - Delete article button (only shown to article's author)
    - Render markdown from server client side
    - Comments section at bottom of page
    - Delete comment button (only shown to comment's author)
- Profile page (URL: /#/@username, /#/@username/favorites )
    - Show basic user info
    - List of articles populated from author's created articles or author's favorited articles

<br />

[![Brought to you by Thinkster](https://raw.githubusercontent.com/gothinkster/realworld/master/media/end.png)](https://thinkster.io)

## Decisions

- **Preserve behavior with end-to-end tests.** Playwright covers registration
  and login, article creation, favorites, comments, following, and pagination.
  These tests are the migration contract and are not changed to accommodate a
  regression.
- **Keep the original RealWorld CSS untouched.** This project measures a stack
  migration rather than a redesign.
- **Keep JWT in `localStorage`.** This follows the RealWorld specification and
  is a known security limitation of the legacy behavior.
- **Configure the API through `REACT_APP_API_URL`.** The retired
  `conduit.productionready.io` host was replaced with
  `https://api.realworld.show/api`, while preserving a local override.
- **Test the production build with a native Node.js server.** Updating the
  obsolete Create React App toolchain only to make its development server run
  would mix Milestone 1 with the planned Vite migration. A dependency-free
  static server keeps this milestone focused.
- **Count Redux explicitly.** The baseline records eight application reducer
  files and nine store slices when the router reducer is included, plus 36
  exported action types.
- **Keep the original license and attribution.** `LICENSE.md` remains the MIT
  license with the 2020 GoThinkster copyright notice.
