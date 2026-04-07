interface StatItem {
  icon: string;
  label: string;
  value: number | string;
  color: string;
  bgColor: string;
}

interface ProfileStatsProps {
  articlesCount: number;
  friendsCount: number;
  likesReceived: number;
  commentsReceived: number;
  joinDate: string;
}

export default function ProfileStats({ articlesCount, friendsCount, likesReceived, commentsReceived, joinDate }: ProfileStatsProps) {
  const stats: StatItem[] = [
    { icon: 'ri-article-line', label: 'Articles', value: articlesCount, color: 'text-blue-900', bgColor: 'bg-blue-50' },
    { icon: 'ri-group-line', label: 'Amis', value: friendsCount, color: 'text-red-600', bgColor: 'bg-red-50' },
    { icon: 'ri-heart-fill', label: 'J\'aime reçus', value: likesReceived, color: 'text-rose-500', bgColor: 'bg-rose-50' },
    { icon: 'ri-chat-3-line', label: 'Commentaires', value: commentsReceived, color: 'text-emerald-600', bgColor: 'bg-emerald-50' },
  ];

  const formattedDate = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(new Date(joinDate));

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
      <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
        <i className="ri-bar-chart-2-line text-blue-900"></i>
        Statistiques
      </h3>

      <div className="grid grid-cols-2 gap-3 mb-4">
        {stats.map((stat) => (
          <div key={stat.label} className={`${stat.bgColor} rounded-xl p-3 flex items-center gap-3`}>
            <div className={`w-9 h-9 flex items-center justify-center rounded-lg bg-white shadow-sm`}>
              <i className={`${stat.icon} text-lg ${stat.color}`}></i>
            </div>
            <div>
              <p className={`text-xl font-black ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-100 pt-3 flex items-center gap-2 text-xs text-gray-400">
        <i className="ri-calendar-line text-blue-900"></i>
        Membre depuis <span className="font-semibold text-gray-600">{formattedDate}</span>
      </div>
    </div>
  );
}
