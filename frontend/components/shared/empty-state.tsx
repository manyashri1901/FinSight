interface EmptyStateProps {
  title?: string;
  description?: string;
}

export default function EmptyState({
  title = "No Data Found",
  description = "There is nothing to display here.",
}: EmptyStateProps) {
  return (
    <div className="rounded-xl bg-gray-50 p-10 text-center">

      <h3 className="text-lg font-semibold">
        {title}
      </h3>

      <p className="mt-2 text-sm text-gray-500">
        {description}
      </p>

    </div>
  );
}