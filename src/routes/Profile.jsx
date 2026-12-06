import ArticleList from '../components/ArticleList';
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import agent from '../lib/agent';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query';
import { articleKeys, profileKeys } from '../lib/queries';
import { PageTitle } from '../lib/title';
import { useSession } from '../hooks/session';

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

const ProfileView = props => {
  const renderTabs = useCallback(() => {
    const username = props.profile.username;
    return (
      <ul className="nav nav-pills outline-active">
        <li className="nav-item">
          <Link
            className={props.favorites ? 'nav-link' : 'nav-link active'}
            to={`/@${username}`}>
            My Articles
          </Link>
        </li>
        <li className="nav-item">
          <Link
            className={props.favorites ? 'nav-link active' : 'nav-link'}
            to={`/@${username}/favorites`}>
            Favorited Articles
          </Link>
        </li>
      </ul>
    );
  }, [props.profile.username, props.favorites]);

  const profile = props.profile;
  if (!profile) {
    return null;
  }

  const isUser = props.currentUser &&
    profile.username === props.currentUser.username;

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
                disabled={props.followInProgress}
                onClick={props.onToggleFollow} />
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="row">
          <div className="col-xs-12 col-md-10 offset-md-1">
            <div className="articles-toggle">
              {renderTabs()}
            </div>
            <ArticleList
              articles={props.articles}
              articlesCount={props.articlesCount}
              currentPage={props.currentPage}
              onSetPage={props.onSetPage} />
          </div>
        </div>
      </div>
    </div>
  );
};

const Profile = props => {
  const { profileHandle } = useParams();
  const username = profileHandle && profileHandle.startsWith('@') ?
    profileHandle.slice(1) :
    null;
  const favorites = Boolean(props.favorites);
  const [page, setPage] = useState(0);
  const session = useSession();
  const queryClient = useQueryClient();

  useEffect(() => setPage(0), [username, favorites]);

  const profileQuery = useQuery({
    queryKey: profileKeys.detail(username),
    queryFn: () => {
      if (!username) {
        return undefined;
      }
      return agent.Profile.get(username);
    },
    retry: 3
  });
  const articlesQuery = useQuery({
    queryKey: articleKeys.list(favorites ? 'favorites' : 'author', username, page),
    queryFn: async () => {
      if (!username) {
        return undefined;
      }
      return favorites ?
        agent.Articles.favoritedBy(username, page) :
        agent.Articles.byAuthor(username, page);
    },
    retry: false,
    placeholderData: keepPreviousData
  });
  const followMutation = useMutation({
    mutationFn: () => {
      const profile = profileQuery.data?.profile;
      if (!profile) {
        throw new Error('Profile not loaded');
      }
      return profile.following
        ? agent.Profile.unfollow(username)
        : agent.Profile.follow(username);
    },
    onSuccess: payload =>
      queryClient.setQueryData(profileKeys.detail(username), payload)
  });

  const profilePayload = profileQuery.data || {};
  const articlesPayload = articlesQuery.data || {};
  const profile = profilePayload.profile;

  return (
    <>
      {profile && <PageTitle title={`${profile.username} - Conduit`} />}
      <ProfileView
      articles={articlesPayload.articles}
      articlesCount={articlesPayload.articlesCount}
      currentPage={page}
      currentUser={session.currentUser}
      favorites={favorites}
      followInProgress={followMutation.isPending}
      onSetPage={setPage}
      onToggleFollow={() => followMutation.mutate()}
      profile={profilePayload.profile} />
    </>
  );
};

export { ProfileView };
export default Profile;