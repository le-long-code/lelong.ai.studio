'use client';

interface EngagementPath {
  label: string;
  topic: string;
}

interface TopicIntentLinksProps {
  heading: string;
  paths: EngagementPath[];
}

export default function TopicIntentLinks({ heading, paths }: TopicIntentLinksProps) {
  const handleSelectTopic = (topic: string) => {
    window.dispatchEvent(new CustomEvent('lelong:prefill-topic', { detail: topic }));
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="mt-7 border-t border-zinc-200/80 pt-5 dark:border-zinc-800/80">
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {heading}
      </p>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {paths.map((item) => (
          <button
            key={item.topic}
            type="button"
            onClick={() => handleSelectTopic(item.topic)}
            className="inline-flex min-h-9 items-center rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-blue-600 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-400 dark:hover:text-blue-400"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
