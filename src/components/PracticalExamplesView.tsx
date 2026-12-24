import { useState } from 'react';
import { Download, FolderGit2, ListChecks } from 'lucide-react';
import { PRACTICAL_EXAMPLES } from '../data/practicalExamples';
import { SPRING_BOOT_BLUEPRINT_FILES } from '../data/springBootBlueprint';
import { PracticalExample } from '../types/learning';
import { CodeBlock } from './CodeBlock';

type ExamplesTab = 'snippets' | 'springboot';
type CategoryFilter = 'all' | PracticalExample['category'];

export function PracticalExamplesView() {
  const [activeTab, setActiveTab] = useState<ExamplesTab>('snippets');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [selectedFilePath, setSelectedFilePath] = useState(SPRING_BOOT_BLUEPRINT_FILES[0].path);

  const visibleExamples =
    category === 'all'
      ? PRACTICAL_EXAMPLES
      : PRACTICAL_EXAMPLES.filter((item) => item.category === category);

  const selectedFile =
    SPRING_BOOT_BLUEPRINT_FILES.find((f) => f.path === selectedFilePath) ??
    SPRING_BOOT_BLUEPRINT_FILES[0];

  const handleDownloadMavenZip = () => {
    const a = document.createElement('a');
    a.href = '/api/spring-project/download';
    a.download = 'llm-rag-spring-boot-maven.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-8">
      <header className="space-y-3 pb-6 border-b border-[#ece7e1]">
        <div className="text-xs font-medium text-[#b55800]">
          Hands-On Engineering · Java 17 · Spring Boot 3 · MySQL · Google Gemini API
        </div>
        <h1 className="text-3xl font-bold text-[#292929]">Practical Examples &amp; Maven Project</h1>
        <p className="text-[15px] text-[#5c5c5c] max-w-[65ch] leading-relaxed">
          Explore runnable Java, Spring Boot, Gemini API, HTML/CSS, and RAG workflow examples—or inspect and download the complete Spring Boot + MySQL Maven source code as a ready-to-run ZIP archive.
        </p>

        {/* Primary view toggle */}
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <div className="inline-flex p-1 bg-[#f5f2ee] rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('snippets')}
              className={`px-4 py-2 text-xs md:text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'snippets'
                  ? 'bg-white text-[#c45f00] shadow-sm'
                  : 'text-[#5c5c5c] hover:text-[#292929]'
              }`}
            >
              Code Examples &amp; Labs
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('springboot')}
              className={`px-4 py-2 text-xs md:text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'springboot'
                  ? 'bg-white text-[#c45f00] shadow-sm'
                  : 'text-[#5c5c5c] hover:text-[#292929]'
              }`}
            >
              Spring Boot &amp; MySQL Project
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadMavenZip}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-semibold text-white orange-gradient-btn rounded-lg shadow-sm cursor-pointer whitespace-nowrap ml-auto"
          >
            <Download className="w-4 h-4" />
            <span>Download Maven ZIP</span>
          </button>
        </div>
      </header>

      {activeTab === 'snippets' ? (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'java', label: 'Java' },
                { id: 'spring', label: 'Spring Boot' },
                { id: 'gemini', label: 'Gemini API' },
                { id: 'frontend', label: 'HTML & CSS' },
                { id: 'rag-workflow', label: 'RAG Workflow' },
                { id: 'exercise', label: 'Lab Exercise' },
              ] as { id: CategoryFilter; label: string }[]
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setCategory(btn.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  category === btn.id
                    ? 'bg-[#fff4e6] border-[#f2c48c] text-[#c45f00] font-semibold'
                    : 'bg-white border-[#ece7e1] text-[#5c5c5c] hover:border-[#ff8c00]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="space-y-6">
            {visibleExamples.map((example) => (
              <article key={example.id} className="rounded-2xl bg-white border border-[#ece7e1] p-6 space-y-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono text-[#737373]">
                    {example.filename} · {example.language}
                  </div>
                  <h2 className="text-xl font-bold text-[#292929]">{example.title}</h2>
                  <p className="text-sm text-[#5c5c5c] leading-relaxed">{example.description}</p>
                </div>

                <CodeBlock code={example.code} label={example.filename} language={example.language} />

                {example.steps ? (
                  <div className="rounded-xl bg-[#fff4e6]/70 border border-[#f5d8b8] p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#b55800]">
                      <ListChecks className="w-4 h-4" />
                      <span>Step-by-Step Lab Instructions</span>
                    </div>
                    <ol className="list-decimal pl-5 space-y-1.5 text-sm text-[#3d342a]">
                      {example.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </div>
                ) : null}

                {example.expectedOutput ? (
                  <div className="rounded-xl bg-[#faf8f5] border border-[#ece7e1] p-4">
                    <div className="text-xs font-semibold text-[#737373] mb-1">Expected Output</div>
                    <pre className="text-xs font-mono text-[#292929] whitespace-pre-wrap">
                      {example.expectedOutput}
                    </pre>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
          <div className="rounded-2xl bg-white border border-[#ece7e1] p-4 space-y-2">
            <div className="flex items-center gap-2 px-2 py-1 text-sm font-semibold text-[#292929]">
              <FolderGit2 className="w-4 h-4 text-[#e87500]" />
              <span>Maven Project Files ({SPRING_BOOT_BLUEPRINT_FILES.length})</span>
            </div>
            <div className="space-y-1 max-h-[560px] overflow-y-auto slim-scroll">
              {SPRING_BOOT_BLUEPRINT_FILES.map((file) => {
                const isSelected = file.path === selectedFile.path;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedFilePath(file.path)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#fff4e6] text-[#c45f00]'
                        : 'text-[#292929] hover:bg-[#f7f4f0]'
                    }`}
                  >
                    <div className="text-xs font-mono truncate font-medium">{file.path.split('/').pop()}</div>
                    <div className="text-[11px] text-[#737373] truncate">{file.layer}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#ece7e1] p-6 space-y-4 min-w-0">
            <div className="space-y-1">
              <div className="text-xs font-mono text-[#e87500]">{selectedFile.layer}</div>
              <h2 className="text-lg font-bold font-mono text-[#292929] break-all">{selectedFile.path}</h2>
              <p className="text-sm text-[#5c5c5c]">{selectedFile.description}</p>
            </div>
            <CodeBlock
              code={selectedFile.content}
              label={selectedFile.path}
              language={selectedFile.language}
            />
          </div>
        </div>
      )}
    </div>
  );
}
