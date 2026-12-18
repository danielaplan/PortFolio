import { useEffect, useState } from 'react';
import { Code2, GitCommit } from 'lucide-react';
import { fetchGitHubStats } from '../services/githubStats';

function GitHubStatsSkeleton({ className }) {
  return (
    <div
      className={`flex flex-wrap items-center gap-4 ${className}`}
      role="status"
      aria-label="Loading GitHub stats"
    >
      <span className="h-3.5 w-28 rounded bg-[var(--bg-raised)] motion-safe:animate-pulse" />
      <span aria-hidden="true" className="h-3.5 w-[1px] bg-[var(--border)]" />
      <span className="h-3.5 w-32 rounded bg-[var(--bg-raised)] motion-safe:animate-pulse" />
      <span aria-hidden="true" className="h-3.5 w-[1px] bg-[var(--border)]" />
      <span className="h-3.5 w-24 rounded bg-[var(--bg-raised)] motion-safe:animate-pulse" />
    </div>
  );
}

export default function GitHubStats({ className = '' }) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    fetchGitHubStats().then((stats) => {
      if (active) setResult(stats);
    });

    return () => {
      active = false;
    };
  }, []);

  if (!result) {
    return <GitHubStatsSkeleton className={className} />;
  }

  const { data, source, error } = result;
  const languages = data.topLanguages.length > 0 ? data.topLanguages.join(' • ') : 'Not available';
  const statusDescription = source === 'fallback'
    ? 'Live GitHub stats are unavailable; showing fallback values.'
    : source === 'stale-cache'
      ? 'Live GitHub stats are unavailable; showing cached values.'
      : undefined;

  return (
    <div
      className={`flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)] sm:text-sm ${className}`}
      aria-label="GitHub account stats"
      title={error ? `${statusDescription} ${error}` : undefined}
    >
      <a
        href={data.latestRepo.url}
        target="_blank"
        rel="noopener noreferrer"
        title={data.latestRepo.name}
        className="inline-flex max-w-full items-center gap-1.5 whitespace-nowrap motion-safe:transition-[color,transform] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:focus-visible:-translate-y-0.5 hover:text-[var(--text-primary)]"
      >
        <img
          src="/contact-icons/github.svg"
          alt=""
          aria-hidden="true"
          className="github-stats-brand-icon size-[18px] shrink-0"
        />
        <span className="truncate">Active: {data.latestRepo.name}</span>
      </a>
      <span aria-hidden="true" className="h-3.5 w-[1px] shrink-0 bg-[var(--border)]" />
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap motion-safe:transition-[color,transform] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 hover:text-[var(--text-primary)]">
        <Code2 size={18} strokeWidth={2.5} className="text-[var(--text-primary)]" aria-hidden="true" />
        <span>Top: {languages}</span>
      </span>
      <span aria-hidden="true" className="h-3.5 w-[1px] shrink-0 bg-[var(--border)]" />
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap motion-safe:transition-[color,transform] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 hover:text-[var(--text-primary)]">
        <GitCommit size={18} strokeWidth={2.5} className="text-[var(--text-primary)]" aria-hidden="true" />
        <span>{source === 'fallback' ? `${data.commitCount}+` : data.commitCount} Commits (1y)</span>
      </span>
      {statusDescription && (
        <span className="sr-only" role="status">
          {statusDescription}
        </span>
      )}
    </div>
  );
}
