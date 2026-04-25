import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function MarkdownRenderer({ content }) {
  if (!content) return null;

  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => <h1 className="text-2xl font-bold text-gray-900 mt-6 mb-3">{children}</h1>,
        h2: ({ children }) => <h2 className="text-xl font-bold text-gray-900 mt-5 mb-2">{children}</h2>,
        h3: ({ children }) => <h3 className="text-lg font-semibold text-gray-900 mt-4 mb-2">{children}</h3>,
        h4: ({ children }) => <h4 className="text-base font-semibold text-gray-800 mt-3 mb-1">{children}</h4>,
        p: ({ children }) => <p className="text-sm text-gray-700 leading-relaxed mb-3">{children}</p>,
        a: ({ href, children }) => (
          <a href={href} className="text-blue-600 hover:text-blue-700 underline" target="_blank" rel="noopener noreferrer">{children}</a>
        ),
        ul: ({ children }) => <ul className="list-disc list-inside text-sm text-gray-700 mb-3 space-y-1 ml-2">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal list-inside text-sm text-gray-700 mb-3 space-y-1 ml-2">{children}</ol>,
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
        blockquote: ({ children }) => (
          <blockquote className="border-l-4 border-blue-400 bg-blue-50/50 pl-4 py-2 my-3 text-sm text-gray-600 italic">{children}</blockquote>
        ),
        code: ({ inline, className, children }) => {
          if (inline) {
            return <code className="bg-gray-100 text-red-600 text-xs px-1.5 py-0.5 rounded font-mono">{children}</code>;
          }
          return (
            <pre className="bg-gray-900 text-gray-100 text-xs rounded-lg p-4 overflow-x-auto my-3">
              <code className={className}>{children}</code>
            </pre>
          );
        },
        table: ({ children }) => (
          <div className="overflow-x-auto my-4">
            <table className="w-full text-sm border-collapse border border-gray-200 rounded-lg overflow-hidden">{children}</table>
          </div>
        ),
        thead: ({ children }) => <thead className="bg-gray-50">{children}</thead>,
        tbody: ({ children }) => <tbody>{children}</tbody>,
        tr: ({ children }) => <tr className="border-b border-gray-200 hover:bg-gray-50">{children}</tr>,
        th: ({ children }) => <th className="text-left px-4 py-2.5 font-semibold text-gray-700 border border-gray-200">{children}</th>,
        td: ({ children }) => <td className="px-4 py-2.5 text-gray-600 border border-gray-200">{children}</td>,
        hr: () => <hr className="border-gray-200 my-4" />,
        strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
        em: ({ children }) => <em className="italic">{children}</em>,
        img: ({ src, alt }) => (
          <img src={src} alt={alt || ""} className="rounded-lg max-w-full my-3 border border-gray-200" loading="lazy" />
        ),
        del: ({ children }) => <del className="line-through text-gray-400">{children}</del>,
        input: ({ checked, type }) => {
          if (type === "checkbox") {
            return <input type="checkbox" checked={checked} readOnly className="mr-1.5 rounded text-blue-600" />;
          }
          return null;
        },
      }}
    >
      {content}
    </Markdown>
  );
}
