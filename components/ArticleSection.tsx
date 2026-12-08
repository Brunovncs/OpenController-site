import type { ReactNode } from "react";

/**
 * A section of a guide or help page: its title on the left on wide screens, the text beside it.
 * `dense` is the help pages' tighter version.
 */
export function ArticleSection({ id, title, dense, children }: { id: string; title: string; dense?: boolean; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={`border-t border-line ${dense ? "py-10 sm:py-12" : "py-12 sm:py-14"}`}>
      <div className={`grid gap-x-10 lg:grid-cols-12 ${dense ? "gap-y-5" : "gap-y-6"}`}>
        <h2 id={id} className={`font-semibold tracking-tight lg:col-span-3 ${dense ? "text-[20px]" : "text-[22px]"}`}>
          {title}
        </h2>
        <div className={`leading-relaxed text-muted lg:col-span-9 ${dense ? "max-w-[44rem] text-[15.5px]" : "max-w-[46rem] text-[15px]"}`}>{children}</div>
      </div>
    </section>
  );
}
