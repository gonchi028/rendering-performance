import Link from "next/link";
import { Icon } from "@/components/ui/icons";
import type { SidebarData, SidebarItem } from "@/data/sidebar";

function SidebarItemComponent({
  item,
  basePath,
}: {
  item: SidebarItem;
  basePath: string;
}) {
  if (item.type === "link") {
    const href = item.href === "/" ? basePath : `${basePath}${item.href}`;
    return (
      <Link
        href={href}
        className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <Icon name={item.icon} className="w-5 h-5 text-gray-500" />
        <span className="flex-1">{item.text}</span>
        {item.badge && (
          <span className="bg-blue-100 text-blue-700 text-xs font-medium px-2 py-0.5 rounded-full">
            {item.badge}
          </span>
        )}
      </Link>
    );
  }

  return <CollapsibleItem item={item} basePath={basePath} />;
}

function CollapsibleItem({
  item,
  basePath,
}: {
  item: { text: string; icon: string; children: { type: "link"; href: string; text: string; badge: string }[] };
  basePath: string;
}) {
  return (
    <div>
      <button className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors w-full">
        <Icon name={item.icon} className="w-5 h-5 text-gray-500" />
        <span className="flex-1 text-left">{item.text}</span>
        <Icon name="chevronDown" className="w-4 h-4 text-gray-400" />
      </button>
      <div className="ml-8 space-y-1 mt-1">
        {item.children.map((child) => (
          <Link
            key={child.text}
            href={`${basePath}${child.href}`}
            className="flex items-center gap-3 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span className="flex-1">{child.text}</span>
            <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-0.5 rounded-full">
              {child.badge}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function SidebarContent({ data, basePath }: { data: SidebarData; basePath: string }) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-gray-200">
        <h2 className="text-lg font-bold italic">Blink</h2>
      </div>
      <div className="px-2 py-2">
        <Link
          href={basePath}
          className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors w-full"
        >
          <Icon name="plus" className="w-4 h-4" />
          New Board
        </Link>
      </div>
      <nav className="flex-1 px-2 space-y-1 overflow-y-auto">
        <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
          {data.header}
        </p>
        {data.items.map((item, i) => (
          <SidebarItemComponent key={i} item={item} basePath={basePath} />
        ))}
      </nav>
      <div className="border-t border-gray-200 px-2 py-2">
        <Link
          href={`${basePath}/settings`}
          className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Icon name="user" className="w-5 h-5 text-gray-500" />
          <span>John Doe</span>
        </Link>
        <Link
          href={`${basePath}/login`}
          className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Icon name="logout" className="w-5 h-5 text-gray-500" />
          <span>Logout</span>
        </Link>
      </div>
    </div>
  );
}
