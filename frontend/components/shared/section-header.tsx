interface SectionHeaderProps {
  title: string;
  description?: string;
}

export default function SectionHeader({
  title,
  description,
}: SectionHeaderProps) {
  return (
    <div className="mb-6">

      <h2 className="text-2xl font-bold text-gray-900">
        {title}
      </h2>

      {description && (
        <p className="mt-1 text-gray-500">
          {description}
        </p>
      )}

    </div>
  );
}