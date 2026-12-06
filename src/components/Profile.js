import ArticleList from './ArticleList';
import React from 'react';
import { Link, useParams } from 'react-router-dom';
import agent from '../agent';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query';
import { articleKeys, profileKeys } from '../queries';
import { withSession } from '../session';

const EditProfileSettings = props => props.isUser ? (
  <Link
    to="/settings"
    className="btn btn-sm btn-outline-secondary action-btn">
    <i className="ion-gear-a"></i> Edit Profile Settings
  </Link>
) : null;

const FollowUserButton = props => {
  if (props.isUser) {
    return null;
  }

  const classes = props.user.following ?
    'btn btn-sm action-btn btn-secondary' :
    'btn btn-sm action-btn btn-outline-secondary';

  return (
    <button
      className={classes}
      disabled={props.disabled}
      onClick={props.onClick}>
      <i className="ion-plus-round"></i>
      &nbsp;
      {props.user.following ? 'Unfollow' : 'Follow'} {props.user.username}
    </button>
  );
};

class ProfileView extends React.Component {
  renderTabs() {
    const username = this.props.profile.username;
    return (
      <ul className="nav nav-pills outline-active">
        <li className="nav-item">
          <Link
            className={this.props.favorites ? 'nav-link' : 'nav-link active'}
            to={`/@${username}`}>
            My Articles
          </Link>
        </li>
        <li className="nav-item">
          <Link
            className={this.props.favorites ? 'nav-link active' : 'nav-link'}
            to={`/@${username}/favorites`}>
            Favorited Articles
          </Link>
        </li>
      </ul>
    );
  }

  render() {
    const profile = this.props.profile;
    if (!profile) {
      return null;
    }

    const isUser = this.props.currentUser &&
      profile.username === this.props.currentUser.username;

    return (
      <div className="profile-page">
        <div className="user-info">
          <div className="container">
            <div className="row">
              <div className="col-xs-12 col-md-10 offset-md-1">
                <img src={profile.image} className="user-img" alt={profile.username} />
                <h4>{profile.username}</h4>
                <p>{profile.bio}</p>
                <EditProfileSettings isUser={isUser} />
                <FollowUserButton
                  isUser={isUser}
                  user={profile}
                  disabled={this.props.followInProgress}
                  onClick={this.props.onToggleFollow} />
              </div>
            </div>
          </div>
        </div>

        <div className="container">
          <div className="row">
            <div className="col-xs-12 col-md-10 offset-md-1">
              <div className="articles-toggle">
                {this.renderTabs()}
              </div>
              <ArticleList
                articles={this.props.articles}
                articlesCount={this.props.articlesCount}
                currentPage={this.props.currentPage}
                onSetPage={this.props.onSetPage} />
            </div>
          </div>
        </div>
      </div>
    );
  }
}

const Profile = props => {
  const { profileHandle } = useParams();
  const username = profileHandle && profileHandle.startsWith('@') ?
    profileHandle.slice(1) :
    null;
  const favorites = Boolean(props.favorites);
  const [page, setPage] = React.useState(0);
  const queryClient = useQueryClient();

  React.useEffect(() => setPage(0), [username, favorites]);

  const profileQuery = useQuery({
    queryKey: profileKeys.detail(username),
    queryFn: () => agent.Profile.get(username),
    enabled: Boolean(username)
  });
  const articlesQuery = useQuery({
    queryKey: articleKeys.list(favorites ? 'favorites' : 'author', username, page),
    queryFn: () => favorites ?
      agent.Articles.favoritedBy(username, page) :
      agent.Articles.byAuthor(username, page),
    enabled: Boolean(username),
    placeholderData: keepPreviousData
  });
  const followMutation = useMutation({
    mutationFn: () => profileQuery.data.profile.following ?
      agent.Profile.unfollow(username) :
      agent.Profile.follow(username),
    onSuccess: payload =>
      queryClient.setQueryData(profileKeys.detail(username), payload)
  });

  const profilePayload = profileQuery.data || {};
  const articlesPayload = articlesQuery.data || {};

  return (
    <ProfileView
      articles={articlesPayload.articles}
      articlesCount={articlesPayload.articlesCount}
      currentPage={page}
      currentUser={props.session.currentUser}
      favorites={favorites}
      followInProgress={followMutation.isPending}
      onSetPage={setPage}
      onToggleFollow={() => followMutation.mutate()}
      profile={profilePayload.profile} />
  );
};

export { ProfileView };
export default withSession(Profile);