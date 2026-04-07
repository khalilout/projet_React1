import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!isLogin && !fullName.trim()) {
      setError('Le nom complet est requis');
      setLoading(false);
      return;
    }

    try {
      const formData = new URLSearchParams();
      formData.append('form_type', isLogin ? 'login' : 'register');
      formData.append('username', username);
      if (!isLogin) formData.append('full_name', fullName);

      // await fetch('...', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      //   body: formData.toString(),
      // });
    } catch (formError) {
      console.warn('Form submission skipped:', formError);
    }

    try {
      if (isLogin) {
        await login(username, password);
      } else {
        await register(username, fullName, password);
      }
      setSubmitSuccess(true);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img
          src="https://st2.depositphotos.com/1006899/8421/i/450/depositphotos_84219350-stock-photo-word-blog-suspended-by-ropes.jpg"
          alt="Paris"
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-blue-800/60 to-red-900/70"></div>

        <div className="absolute left-0 top-0 bottom-0 flex">
          <div className="w-2 bg-white opacity-90"></div>
          
        </div>

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="flex items-center gap-3">
            <div className="flex h-9 overflow-hidden rounded shadow-md">
              <div className="w-3 bg-white"></div>
            </div>
            <span className="text-2xl font-bold text-white tracking-wide">Blogify</span>
          </div>

          <div>
            <h2 className="text-4xl font-bold text-white leading-tight mb-4">
              Partagez vos
              <br />
              <span className="text-red-400">idées</span> avec
              <br />
              le monde
            </h2>
            <p className="text-blue-100 text-lg leading-relaxed">
              Créez, publiez et partagez vos articles avec vos amis en toute simplicité.
            </p>
          </div>

          <div className="flex gap-8">
            {[
              { value: '500+', label: 'Articles publiés' },
              { value: '120+', label: 'Auteurs actifs' },
              { value: '2k+', label: 'Lecteurs' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-blue-200 text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="flex h-8 overflow-hidden rounded shadow">
              <div className="w-2.5 bg-blue-600"></div>
              <div className="w-2.5 bg-white border-y border-gray-200"></div>
              <div className="w-2.5 bg-red-600"></div>
            </div>
            <span className="text-xl font-bold text-blue-900">Mon Blog</span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-blue-900 mb-2">
              {isLogin ? 'Bon retour !' : 'Créer un compte'}
            </h1>
            <p className="text-gray-500 text-sm">
              {isLogin
                ? 'Connectez-vous pour accéder à votre espace personnel'
                : 'Rejoignez la communauté et commencez à écrire'}
            </p>
          </div>

          {error && (
            <div className="mb-5 p-4 bg-red-50 border-l-4 border-red-600 rounded-lg flex items-start gap-3">
              <i className="ri-error-warning-line text-lg text-red-600 mt-0.5"></i>
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {submitSuccess && (
            <div className="mb-5 p-4 bg-blue-50 border-l-4 border-blue-600 rounded-lg flex items-start gap-3">
              <i className="ri-checkbox-circle-line text-lg text-blue-600 mt-0.5"></i>
              <p className="text-sm text-blue-800">Connexion réussie !</p>
            </div>
          )}

          <form onSubmit={handleSubmit} data-readdy-form className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-blue-900 mb-1.5">
                Nom d&apos;utilisateur
              </label>
              <div className="relative">
                <i className="ri-user-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-base"></i>
                <input
                  type="text"
                  name="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm bg-gray-50 focus:bg-white"
                  placeholder="votre_nom_utilisateur"
                />
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-blue-900 mb-1.5">
                  Nom complet
                </label>
                <div className="relative">
                  <i className="ri-id-card-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-base"></i>
                  <input
                    type="text"
                    name="full_name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required={!isLogin}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm bg-gray-50 focus:bg-white"
                    placeholder="Jean Dupont"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-blue-900 mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <i className="ri-lock-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-base"></i>
                <input
                  type="password"
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm bg-gray-50 focus:bg-white"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-900 hover:bg-blue-800 text-white py-3 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer flex items-center justify-center gap-2 shadow-md hover:shadow-lg mt-2"
            >
              {loading ? (
                <>
                  <i className="ri-loader-4-line animate-spin"></i>
                  Chargement...
                </>
              ) : (
                <>
                  <i className={isLogin ? 'ri-login-box-line' : 'ri-user-add-line'}></i>
                  {isLogin ? 'Se connecter' : "S'inscrire"}
                </>
              )}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-200"></div>
            <span className="text-xs text-gray-400 font-medium">OU</span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>

          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setSubmitSuccess(false);
            }}
            className="w-full py-3 border-2 border-blue-900 text-blue-900 rounded-lg font-semibold hover:bg-blue-50 transition-all whitespace-nowrap cursor-pointer text-sm"
          >
            {isLogin ? "Pas encore de compte ? S'inscrire" : 'Déjà un compte ? Se connecter'}
          </button>

          {isLogin && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className="ri-information-line text-blue-600 text-sm"></i>
                </div>
                <p className="text-xs font-bold text-blue-900">Tester avec ces comptes</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-blue-700 font-mono bg-white px-2 py-1 rounded border border-blue-100">
                  ansata / password123
                </p>
                <p className="text-xs text-blue-700 font-mono bg-white px-2 py-1 rounded border border-blue-100">
                  fatou / password123
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
