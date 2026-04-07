export default function RichTextEditor({ value, onChange }) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-48 px-4 py-3 text-sm border-none rounded-lg focus:ring-0 outline-none resize-none"
      placeholder="Rédigez votre article ici..."
    />
  );
}

