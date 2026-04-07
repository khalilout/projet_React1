import { lazy } from 'react';

const HomePage = lazy(() => import('../pages/home/page'));
const LoginPage = lazy(() => import('../pages/login/page'));
const DashboardPage = lazy(() => import('../pages/dashboard/page'));
const FriendsPage = lazy(() => import('../pages/friends/page'));
const MyArticlesPage = lazy(() => import('../pages/my-articles/page'));
const NewArticlePage = lazy(() => import('../pages/articles/new/page'));
const EditArticlePage = lazy(() => import('../pages/articles/edit/page'));
const ArticleViewPage = lazy(() => import('../pages/articles/view/page'));
const ProfilePage = lazy(() => import('../pages/profile/page'));
const NotFoundPage = lazy(() => import('../pages/NotFound'));

const routes = [
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/dashboard',
    element: <DashboardPage />,
  },
  {
    path: '/friends',
    element: <FriendsPage />,
  },
  {
    path: '/my-articles',
    element: <MyArticlesPage />,
  },
  {
    path: '/articles/new',
    element: <NewArticlePage />,
  },
  {
    path: '/articles/:id/edit',
    element: <EditArticlePage />,
  },
  {
    path: '/articles/:id',
    element: <ArticleViewPage />,
  },
  {
    path: '/profile',
    element: <ProfilePage />,
  },
  {
    path: '/profile/:userId',
    element: <ProfilePage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
];

export default routes;