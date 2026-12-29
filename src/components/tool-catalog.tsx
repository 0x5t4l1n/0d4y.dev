"use client";

import { categories, planned, tools, type Category } from "@/data/tools";
import { useFlipFilter } from "@/lib/use-flip-filter";
import { FilterPills } from "./filter-pills";
import { ToolCard } from "./tool-card";

const options = ["All", ...categories] as const;

export function ToolCatalog() {
  const { filter, choose, list } = useFlipFilter<"All" | Category>("All");
  const matches = (item: { category: Category }) => filter === "All" || item.category === filter;
  const shown = tools.filter(matches).length;
  const slots = planned.filter(matches);

  return (
    <>
      <FilterPills label="Filter tools by category" options={options} value={filter} onChange={choose} />
      <p role="status" className="note">
        {shown > 0 ? `${shown} published, ${slots.length} planned.` : `Nothing published in ${filter} yet, ${slots.length} planned.`}
      </p>
      <ul ref={list} className="cards">
        {tools.map((tool) => (
          <ToolCard key={tool.repo} tool={tool} hidden={!matches(tool)} />
        ))}
      </ul>
      {slots.length > 0 && (
        <ul className="slots">
          {slots.map((slot) => (
            <li key={slot.name}>
              <h3>{slot.name}</h3>
              <p>{slot.description}</p>
              <p>Coming soon</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
