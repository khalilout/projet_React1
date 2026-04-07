import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
// import RichTextEditor from './components/RichTextEditor';
import { mockApi } from '../../../services/mockApi';

export default function NewArticlePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [allowComments, setAllowComments] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const showNotification = (message, type) => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      showNotification('Le titre est obligatoire', 'error');
      return;
    }

    if (!content.trim() || content === '<p><br></p>') {
      showNotification('Le contenu ne peut pas être vide', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      await mockApi.createArticle({
        title: title.trim(),
        content,
        isPublic,
        allowComments,
        authorId: user.id,
      });

      showNotification('Article publié avec succès !', 'success');
      setTimeout(() => {
        navigate('/my-articles');
      }, 1000);
    } catch (error) {
      showNotification('Erreur lors de la publication', 'error');
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/my-articles');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors mb-4"
          >
            <i className="ri-arrow-left-line"></i>
            <span className="text-sm font-medium">Retour</span>
          </button>
          <h1 className="text-3xl font-bold text-slate-900">Nouvel article</h1>
          <p className="text-slate-600 mt-2">Partagez vos idées avec votre communauté</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-6 space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-slate-900 mb-2">
                Titre de l'article
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Donnez un titre accrocheur à votre article..."
                className="w-full px-4 py-3 text-lg border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                maxLength={200}
              />
              <p className="text-xs text-slate-500 mt-1">{title.length}/200 caractères</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Contenu
              </label>
              <div className="border border-slate-300 rounded-lg focus-within:ring-2 focus-within:ring-teal-500 focus-within:border-transparent transition-all">
                {/* <RichTextEditor value={content} onChange={setContent} /> */}
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Rédigez votre article ici..."
                  className="w-full h-48 px-4 py-3 text-sm border-none rounded-lg focus:ring-0 outline-none resize-none"
                />

</div>



            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-slate-200">
              <div className="flex items-center gap-3 flex-1">
                <button
                  type="button"
                  onClick={() => setIsPublic(!isPublic)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isPublic ? 'bg-teal-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isPublic ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <div className="flex items-center gap-2">
                  <i className={`${isPublic ? 'ri-global-line text-teal-600' : 'ri-lock-line text-slate-500'}`}></i>
                  <span className="text-sm font-medium text-slate-700">
                    {isPublic ? 'Article public' : 'Article privé'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-1">
                <button
                  type="button"
                  onClick={() => setAllowComments(!allowComments)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    allowComments ? 'bg-teal-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      allowComments ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <div className="flex items-center gap-2">
                  <i className={`${allowComments ? 'ri-chat-3-line text-teal-600' : 'ri-chat-off-line text-slate-500'}`}></i>
                  <span className="text-sm font-medium text-slate-700">
                    {allowComments ? 'Commentaires activés' : 'Commentaires désactivés'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 bg-slate-50 rounded-b-xl flex items-center justify-end gap-3 border-t border-slate-200">
            <button
              type="button"
              onClick={handleCancel}
              className="px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap"
            >
              {isSubmitting ? (
                <>
                  <i className="ri-loader-4-line animate-spin"></i>
                  Publication...
                </>
              ) : (
                <>
                  <i className="ri-send-plane-fill"></i>
                  Publier
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 animate-slide-up">
          <div
            className={`px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 ${
              toastType === 'success'
                ? 'bg-teal-600 text-white'
                : 'bg-red-600 text-white'
            }`}
          >
            <i className={`text-xl ${toastType === 'success' ? 'ri-checkbox-circle-fill' : 'ri-error-warning-fill'}`}></i>
            <span className="font-medium">{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}