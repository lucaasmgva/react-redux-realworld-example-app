import ArticleList from '../components/ArticleList';
import React, { useState } from 'react';
import { Link, useParams } from 'react-router';
import agent, { pageSize } from '../lib/agent';
import { isMissing, NotFound, QueryStatus } from '../components/QueryStatus';
import {
  type UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query';
import { articleKeys, profileKeys } from '../lib/queries';
import { PageTitle } from '../lib/title';
import { useSession } from '../hooks/session';
import type { ArticleListResponse, Profile as ProfileData, User } from '../lib/api-schemas';

interface EditProfileSettingsProps {
  isUser: boolean;
}

interface FollowUserButtonProps {
  disabled: boolean;
  isUser: boolean;
  onClick: () => void;
  user: ProfileData;
}

interface ProfileViewProps {
  articlesQuery: UseQueryResult<ArticleListResponse>;
  currentPage: number;
  currentUser: User | null;
  favorites: boolean;
  followInProgress: boolean;
  onSetPage: (page: number) => void;
  onToggleFollow: () => void;
  profile?: ProfileData;
}

interface ProfileProps {
  favorites?: boolean;
}

const EditProfileSettings = ({ isUser }: EditProfileSettingsProps) => isUser ? (
  <Link
    to="/settings"
    className="btn btn-sm btn-outline-secondary action-btn">
    <i className="ion-gear-a"></i> Edit Profile Settings
  </Link>
) : null;

const FollowUserButton = ({
  disabled,
  isUser,
  onClick,
  user
}: FollowUserButtonProps) => {
  if (isUser) {
    return null;
  }

  const classes = user.following ?
    'btn btn-sm action-btn btn-secondary' :
    'btn btn-sm action-btn btn-outline-secondary';

  return (
    <button
      className={classes}
      disabled={disabled}
      onClick={onClick}>
      <i className="ion-plus-round"></i>
      &nbsp;
      {user.following ? 'Unfollow' : 'Follow'} {user.username}
    </button>
  );
};

const ProfileView = ({
  articlesQuery,
  currentPage,
  currentUser,
  favorites,
  followInProgress,
  onSetPage,
  onToggleFollow,
  profile
}: ProfileViewProps) => {
  if (!profile) {
    return null;
  }

  const isUser = Boolean(currentUser && profile.username === currentUser.username);

  return (
    <div className="profile-page">
      <div className="user-info">
        <div className="container">
          <div className="row">
            <div className="col-xs-12 col-md-10 offset-md-1">
              <img src={profile.image ?? undefined} className="user-img" alt={profile.username} />
              <h4>{profile.username}</h4>
              <p>{profile.bio}</p>
              <EditProfileSettings isUser={isUser} />
              <FollowUserButton
                isUser={isUser}
                user={profile}
                disabled={followInProgress}
                onClick={onToggleFollow} />
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="row">
          <div className="col-xs-12 col-md-10 offset-md-1">
            <div className="articles-toggle">
              <ul className="nav nav-pills outline-active">
                <li className="nav-item">
                  <Link
                    className={favorites ? 'nav-link' : 'nav-link active'}
                    to={`/@${profile.username}`}>
                    My Articles
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className={favorites ? 'nav-link active' : 'nav-link'}
                    to={`/@${profile.username}/favorites`}>
                    Favorited Articles
                  </Link>
                </li>
              </ul>
            </div>
            <ArticleList
              query={articlesQuery}
              pageSize={pageSize.profile}
              currentPage={currentPage}
              onSetPage={onSetPage} />
          </div>
        </div>
      </div>
    </div>
  );
};

const ProfileArticles = ({
  username,
  favorites,
  currentUser
}: {
  username: string;
  favorites: boolean;
  currentUser: User | null;
}) => {
  const [page, setPage] = useState(0);
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: profileKeys.detail(username),
    queryFn: ({ signal }) => agent.Profiles.get(username, signal),
    retry: false,
    enabled: Boolean(username)
  });
  const articlesQuery = useQuery({
    queryKey: articleKeys.list(favorites ? 'favorites' : 'author', username, page),
    queryFn: async ({ signal }) => {
      return favorites
        ? agent.Articles.favoritedBy(username, page, signal)
        : agent.Articles.byAuthor(username, page, signal);
    },
    retry: false,
    enabled: Boolean(username)
  });
  const followMutation = useMutation({
    mutationFn: () => {
      const profile = profileQuery.data?.profile;
      if (!profile) {
        throw new Error('Profile not loaded');
      }
      return profile.following
        ? agent.Profiles.unfollow(username)
        : agent.Profiles.follow(username);
    },
    onSuccess: payload =>
      queryClient.setQueryData(profileKeys.detail(username), payload)
  });

  const profile = profileQuery.data?.profile;

  if (isMissing(profileQuery.error)) return <NotFound resource="Profile" />;

  return (
    <>
      <PageTitle title={`${username} - Conduit`} />
      <QueryStatus query={profileQuery} resource="profile" />
      <ProfileView
        articlesQuery={articlesQuery}
        currentPage={page}
        currentUser={currentUser}
        favorites={favorites}
        followInProgress={followMutation.isPending}
        onSetPage={setPage}
        onToggleFollow={() => followMutation.mutate()}
        profile={profile} />
    </>
  );
};

const Profile = ({ favorites = false }: ProfileProps) => {
  const { profileHandle } = useParams();
  const username = profileHandle && profileHandle.startsWith('@')
    ? profileHandle.slice(1)
    : null;
  const session = useSession();

  if (!username || username.includes('/')) return <NotFound />;
  return (
    <ProfileArticles
      key={`${session.generation}-${username}-${favorites}`}
      username={username}
      favorites={favorites}
      currentUser={session.currentUser} />
  );
};

export { ProfileView };
export default Profile;