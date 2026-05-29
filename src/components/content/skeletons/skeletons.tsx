export function SidebarSkeleton() {
  return (
    <div className="flex flex-col h-full animate-pulse">
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="h-6 bg-gray-200 rounded w-16" />
      </div>
      <div className="px-2 py-2">
        <div className="h-9 bg-blue-200 rounded-lg" />
      </div>
      <div className="px-4 py-2 space-y-3 flex-1">
        <div className="h-3 bg-gray-200 rounded w-16" />
        {[...Array(7)].map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-3 py-2">
            <div className="w-5 h-5 bg-gray-200 rounded" />
            <div className="h-4 bg-gray-200 rounded flex-1" />
          </div>
        ))}
      </div>
      <div className="border-t border-gray-200 px-3 py-2 space-y-2">
        <div className="h-8 bg-gray-200 rounded-lg" />
        <div className="h-8 bg-gray-200 rounded-lg" />
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
            <div className="h-4 bg-gray-200 rounded w-24" />
            <div className="h-8 bg-gray-200 rounded w-32" />
            <div className="h-4 bg-gray-200 rounded w-16" />
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <div className="h-6 bg-gray-200 rounded w-48" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 bg-gray-100 rounded" />
        ))}
      </div>
    </div>
  );
}

export function MessagesSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden animate-pulse">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="h-6 bg-gray-200 rounded w-24" />
      </div>
      {[...Array(8)].map((_, i) => (
        <div key={i} className="px-6 py-4 border-b border-gray-100 flex items-start gap-4">
          <div className="w-2 h-2 rounded-full bg-gray-200 mt-2" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-32" />
            <div className="h-3 bg-gray-200 rounded w-48" />
            <div className="h-3 bg-gray-100 rounded w-64" />
          </div>
        </div>
      ))}
    </div>
  );
}
