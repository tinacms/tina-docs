import { usePathname } from "next/navigation";
import React from "react";
import { useNavigation } from "../docs/layout/navigation-context";
import { DynamicLink } from "./dynamic-link";

export function Pagination() {
  const [prevPage, setPrevPage] = React.useState<any>(null);
  const [nextPage, setNextPage] = React.useState<any>(null);
  const pathname = usePathname();
  const docsData = useNavigation();

  React.useEffect(() => {
    if (!docsData?.data) return;

    // Flatten the hierarchical structure into a linear array
    const flattenItems = (items: any[]): any[] => {
      const flattened: any[] = [];

      const traverse = (itemList: any[]) => {
        for (const item of itemList) {
          if (item.slug) {
            flattened.push({
              slug: item.slug.id,
              title: item.slug.title,
            });
          }
          if (item.items) {
            // This has nested items, traverse them
            traverse(item.items);
          }
        }
      };

      traverse(items);
      return flattened;
    };

    const getAllPages = (): any[] => {
      const allPages: any[] = [];

      for (const tab of docsData.data) {
        if (tab.items) {
          const flattenedItems = flattenItems(tab.items);
          allPages.push(...flattenedItems);
        }
      }

      return allPages;
    };

    // Get current slug from pathname
    const slug =
      pathname === "/docs"
        ? "content/docs/index.mdx"
        : `content${pathname}.mdx`;

    // Get all pages in sequence
    const allPages = getAllPages();

    // Find current page index
    const currentIndex = allPages.findIndex((page: any) => page.slug === slug);

    if (currentIndex !== -1) {
      // Set previous page (if exists)
      const prev = currentIndex > 0 ? allPages[currentIndex - 1] : null;
      setPrevPage(prev);

      // Set next page (if exists)
      const next =
        currentIndex < allPages.length - 1 ? allPages[currentIndex + 1] : null;
      setNextPage(next);
    } else {
      setPrevPage(null);
      setNextPage(null);
    }
  }, [docsData, pathname]);

  return (
    <div className="flex justify-between mt-2 py-4 rounded-lg gap-4 w-full">
      {prevPage?.slug ? (
        //Slices to remove content/ and .mdx from the filepath, and removes /index for index pages
        <DynamicLink
          href={prevPage.slug.slice(7, -4).replace(/\/index$/, "/")}
          passHref
        >
          <div className="group cursor-pointer py-4 text-left">
            <span className="mb-1 block text-sm text-neutral-text-secondary">
              <span aria-hidden="true">←</span> Back
            </span>
            <span className="block text-lg font-semibold leading-snug text-neutral-text transition-colors duration-150 ease-out group-hover:text-brand-primary-text group-hover:underline group-hover:underline-offset-4">
              {prevPage.title}
            </span>
          </div>
        </DynamicLink>
      ) : (
        <div />
      )}
      {nextPage?.slug ? (
        //Slices to remove content/ and .mdx from the filepath, and removes /index for index pages
        <DynamicLink
          href={nextPage.slug.slice(7, -4).replace(/\/index$/, "/")}
          passHref
        >
          <div className="group cursor-pointer py-4 text-right">
            <span className="mb-1 block text-sm text-neutral-text-secondary">
              Next <span aria-hidden="true">→</span>
            </span>
            <span className="block text-lg font-semibold leading-snug text-neutral-text transition-colors duration-150 ease-out group-hover:text-brand-primary-text group-hover:underline group-hover:underline-offset-4">
              {nextPage.title}
            </span>
          </div>
        </DynamicLink>
      ) : (
        <div />
      )}
    </div>
  );
}
