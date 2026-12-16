import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// Rendered on the server: lessons ship as HTML, not as a markdown parser in the browser.
const components: Components = {
  h1: ({ children }) => <h2 className="text-lg font-black text-gray-900 dark:text-white mt-7 mb-2">{children}</h2>,
  h2: ({ children }) => <h2 className="text-lg font-black text-gray-900 dark:text-white mt-7 mb-2">{children}</h2>,
  h3: ({ children }) => <h3 className="text-base font-bold text-gray-900 dark:text-white mt-5 mb-1.5">{children}</h3>,
  h4: ({ children }) => <h4 className="text-sm font-bold text-gray-800 dark:text-gray-100 mt-4 mb-1">{children}</h4>,
  p: ({ children }) => <p className="text-[15px] text-gray-700 dark:text-gray-300 leading-relaxed mb-4">{children}</p>,
  ul: ({ children }) => <ul className="list-disc pl-6 mb-4 space-y-1.5 marker:text-violet-400">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 space-y-1.5 marker:text-violet-400">{children}</ol>,
  li: ({ children }) => <li className="text-[15px] text-gray-700 dark:text-gray-300 leading-relaxed">{children}</li>,
  strong: ({ children }) => <strong className="font-bold text-gray-900 dark:text-white">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-violet-600 dark:text-violet-300 underline underline-offset-2 hover:text-violet-500">{children}</a>,
  blockquote: ({ children }) => <blockquote className="border-l-4 border-violet-400/60 pl-4 my-4 text-gray-600 dark:text-gray-400 italic">{children}</blockquote>,
  hr: () => <hr className="my-6 border-black/10 dark:border-white/10" />,
  table: ({ children }) => <div className="overflow-x-auto mb-4"><table className="w-full text-sm border-collapse">{children}</table></div>,
  th: ({ children }) => <th className="text-left font-bold text-gray-900 dark:text-white border-b border-black/15 dark:border-white/15 px-3 py-2">{children}</th>,
  td: ({ children }) => <td className="text-gray-700 dark:text-gray-300 border-b border-black/5 dark:border-white/10 px-3 py-2 align-top">{children}</td>,
  pre: ({ children }) => <pre className="my-4 rounded-xl bg-gray-950 text-emerald-100 border border-white/10 p-4 overflow-x-auto text-[12.5px] leading-relaxed font-mono">{children}</pre>,
  code: ({ className, children }) => {
    const block = /language-/.test(className ?? "") || String(children).includes("\n");
    return block ? <code className={className}>{children}</code> : <code className="px-1.5 py-0.5 rounded-md bg-black/[0.07] dark:bg-white/10 text-violet-700 dark:text-violet-300 text-[0.85em] font-mono">{children}</code>;
  },
};

export default function Markdown({ text }: { text: string }) {
  return <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{text}</ReactMarkdown>;
}
