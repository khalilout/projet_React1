import { useState } from 'react';

interface CoverPhotoProps {
  coverUrl: string;
  avatarColor: string;
  initials: string;
  fullName: string;
  username: string;
  isOwner: boolean;
  onChangeCover: (url: string) => void;
}

const COVER_OPTIONS = [
  'https://readdy.ai/api/search-image?query=abstract%20geometric%20pattern%20deep%20navy%20blue%20red%20white%20minimalist%20modern%20background%20texture%20elegant%20professional&width=1200&height=320&seq=cover-01&orientation=landscape',
  'https://readdy.ai/api/search-image?query=Paris%20cityscape%20Eiffel%20Tower%20aerial%20view%20blue%20sky%20white%20clouds%20French%20flag%20colors%20elegant%20urban%20landscape&width=1200&height=320&seq=cover-02&orientation=landscape',
  'https://readdy.ai/api/search-image?query=ocean%20waves%20sunset%20red%20orange%20sky%20horizon%20dramatic%20seascape%20wide%20panoramic%20view&width=1200&height=320&seq=cover-03&orientation=landscape',
  'https://readdy.ai/api/search-image?query=mountain%20landscape%20snow%20peaks%20blue%20sky%20white%20clouds%20dramatic%20alpine%20scenery%20wide%20panoramic&width=1200&height=320&seq=cover-04&orientation=landscape',
  'https://readdy.ai/api/search-image?query=abstract%20flowing%20lines%20dark%20navy%20blue%20red%20accent%20modern%20digital%20art%20background%20wallpaper&width=1200&height=320&seq=cover-05&orientation=landscape',
];

export default function CoverPhoto({ coverUrl, avatarColor, initials, fullName, username, isOwner, onChangeCover }: CoverPhotoProps) {
  const [showPicker, setShowPicker] = useState(false);

  return (
    <div className="relative">
      {/* Cover image */}
      <div className="w-full h-56 bg-blue-900 overflow-hidden relative">
        <img
          src={coverUrl}
          alt="Photo de couverture"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-black/10"></div>
        {isOwner && (
          <button
            onClick={() => setShowPicker(!showPicker)}
            className="absolute bottom-3 right-4 flex items-center gap-1.5 px-3 py-1.5 bg-black/50 hover:bg-black/70 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap backdrop-blur-sm"
          >
            <i className="ri-camera-line text-sm"></i>
            Modifier la couverture
          </button>
        )}
      </div>

      {/* Cover picker */}
      {showPicker && (
        <div className="absolute top-full left-0 right-0 z-30 bg-white border border-gray-200 rounded-2xl shadow-2xl p-4 mt-2 mx-4">
          <p className="text-sm font-bold text-gray-800 mb-3">Choisir une photo de couverture</p>
          <div className="grid grid-cols-5 gap-2">
            {COVER_OPTIONS.map((url, i) => (
              <button
                key={i}
                onClick={() => { onChangeCover(url); setShowPicker(false); }}
                className={`h-14 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${coverUrl === url ? 'border-red-500' : 'border-transparent hover:border-blue-900'}`}
              >
                <img src={url} alt={`Couverture ${i + 1}`} className="w-full h-full object-cover object-top" />
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowPicker(false)}
            className="mt-3 w-full py-2 text-xs text-gray-500 hover:text-gray-700 cursor-pointer"
          >
            Annuler
          </button>
        </div>
      )}

      {/* Avatar */}
      <div className="px-6 pb-0">
        <div className={`w-24 h-24 rounded-full flex items-center justify-center text-white font-black text-2xl border-4 border-white -mt-12 shadow-lg ${avatarColor}`}>
          {initials}
        </div>
      </div>
    </div>
  );
}
