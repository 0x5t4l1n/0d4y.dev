import type { Tool } from "@/data/tools";
import { CopyField } from "./copy-field";
import { Roll } from "./roll";

export function ToolCard({ tool, hidden }: { tool: Tool; hidden?: boolean }) {
  const [owner, name] = tool.repo.split("/");
  return (
    <li className="card" hidden={hidden}>
      <p className="card-top">
        <span className="font-mono">{owner}/</span>
        <span className="font-mono">{tool.version}</span>
      </p>
      <h3>{name}</h3>
      <p>{tool.description}</p>
      <p className="tags">
        <span>{tool.language}</span>
        <span>{tool.category}</span>
        <span>{tool.license}</span>
      </p>
      <CopyField value={tool.command} label={`${name} install command`} prompt />
      <p className="card-foot">
        <a href={`https://github.com/${tool.repo}`}>
          <Roll>GitHub</Roll>
          <span className="sr-only">: {tool.repo}</span>
        </a>
        {tool.docs && (
          <a href={tool.docs}>
            <Roll>Documentation</Roll>
            <span className="sr-only">: {name}</span>
          </a>
        )}
      </p>
    </li>
  );
}
