import { useNavigate, useRoutes } from 'react-router-dom';
import { Suspense, createElement, useEffect } from 'react';
import routes from './config';

let navigateResolver;

export const navigatePromise = new Promise((resolve) => {
  navigateResolver = resolve;
});

export function AppRoutes() {
  const element = useRoutes(routes);
  const navigate = useNavigate();

  useEffect(() => {
    window.REACT_APP_NAVIGATE = navigate;
    navigateResolver(window.REACT_APP_NAVIGATE);
  }, [navigate]);

  return createElement(
    Suspense,
    {
      fallback: createElement(
        'div',
        { className: 'min-h-screen flex items-center justify-center bg-gray-50' },
        createElement('div', { className: 'text-sm font-semibold text-gray-600' }, 'Chargement...')
      ),
    },
    element
  );
}
