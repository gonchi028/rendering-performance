import Link from "next/link";

const variants = [
  {
    name: "Client-Side Rendering",
    slug: "csr",
    description: "Data fetched in useEffect after JS loads. Identical to Vite SPA behavior.",
    pages: [
      { name: "Dashboard", href: "/csr" },
      { name: "Inbox", href: "/csr/inbox" },
      { name: "Settings", href: "/csr/settings" },
      { name: "Login", href: "/csr/login" },
    ],
  },
  {
    name: "Server-Side Rendering (props)",
    slug: "ssr",
    description: "Data fetched on server, passed as props to client components. Equivalent to getServerSideProps.",
    pages: [
      { name: "Dashboard", href: "/ssr" },
      { name: "Inbox", href: "/ssr/inbox" },
      { name: "Settings", href: "/ssr/settings" },
      { name: "Login", href: "/ssr/login" },
    ],
  },
  {
    name: "React Server Components",
    slug: "rsc",
    description: "Async server components fetch data directly. No Suspense — waits for all data before sending.",
    pages: [
      { name: "Dashboard", href: "/rsc" },
      { name: "Inbox", href: "/rsc/inbox" },
      { name: "Settings", href: "/rsc/settings" },
      { name: "Login", href: "/rsc/login" },
    ],
  },
  {
    name: "RSC + Suspense Streaming",
    slug: "rsc-stream",
    description: "Each section wrapped in Suspense. Streams independently as data resolves. Maximum perceived performance.",
    pages: [
      { name: "Dashboard", href: "/rsc-stream" },
      { name: "Inbox", href: "/rsc-stream/inbox" },
      { name: "Settings", href: "/rsc-stream/settings" },
      { name: "Login", href: "/rsc-stream/login" },
    ],
  },
  {
    name: "Static Site Generation",
    slug: "ssg",
    description: "HTML generated at build time. Data imported directly — no fetch, no API call. Served as static file.",
    pages: [
      { name: "Dashboard", href: "/ssg" },
      { name: "Inbox", href: "/ssg/inbox" },
      { name: "Settings", href: "/ssg/settings" },
      { name: "Login", href: "/ssg/login" },
    ],
  },
  {
    name: "SSG + Incremental Static Regeneration",
    slug: "ssg-isr",
    description: "Static pages regenerated periodically (every 60s). Fetches data with revalidate cache. Best of static + fresh data.",
    pages: [
      { name: "Dashboard", href: "/ssg-isr" },
      { name: "Inbox", href: "/ssg-isr/inbox" },
      { name: "Settings", href: "/ssg-isr/settings" },
      { name: "Login", href: "/ssg-isr/login" },
    ],
  },
];

const apiEndpoints = [
  { name: "GET /api/sidebar", delay: "100ms", description: "Sidebar navigation items" },
  { name: "GET /api/statistics", delay: "700ms", description: "Dashboard statistics table (40 rows)" },
  { name: "GET /api/messages", delay: "1000ms", description: "Inbox messages (8 items)" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold italic text-gray-900">RSC Performance Demo</h1>
          <p className="mt-3 text-gray-600 text-lg">
            Compare rendering strategies side-by-side in a single Next.js App Router application
          </p>
          <p className="mt-2 text-sm text-gray-400">
            Based on &quot;React Server Components: Do They Really Improve Performance?&quot; by developerway.com
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {variants.map((variant) => (
            <div
              key={variant.slug}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-blue-100 text-blue-700 text-xs font-mono px-2 py-1 rounded">
                  /{variant.slug}
                </span>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">{variant.name}</h2>
              <p className="text-sm text-gray-500 mb-4">{variant.description}</p>
              <div className="flex flex-wrap gap-2">
                {variant.pages.map((page) => (
                  <Link
                    key={page.href}
                    href={page.href}
                    className="px-3 py-1.5 bg-gray-100 hover:bg-blue-50 hover:text-blue-600 text-sm text-gray-700 rounded-lg transition-colors"
                  >
                    {page.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">API Endpoints (simulated latency)</h2>
          <div className="space-y-3">
            {apiEndpoints.map((ep) => (
              <div key={ep.name} className="flex items-center gap-4 py-2 border-b border-gray-100 last:border-0">
                <code className="text-sm font-mono text-blue-600">{ep.name}</code>
                <span className="text-sm text-amber-600 font-medium">{ep.delay}</span>
                <span className="text-sm text-gray-500">{ep.description}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">How to Measure</h2>
          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
            <li>Open Chrome DevTools Performance tab</li>
            <li>CPU: 6x slowdown | Network: Slow 4G</li>
            <li>Use HTTP/2 reverse proxy: <code className="bg-gray-100 px-1 rounded">caddy reverse-proxy --to :3000</code></li>
            <li>Access via <code className="bg-gray-100 px-1 rounded">https://localhost/{`{variant}`}/{`{page}`}</code></li>
            <li>Record: LCP, Sidebar visible, Messages visible, Toggle interactive</li>
            <li>Take median of 3-5 recordings</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
