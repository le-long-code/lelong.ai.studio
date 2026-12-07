import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function ProjectNotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto flex max-w-3xl flex-1 flex-col items-start justify-center px-6 py-24">
        <p className="font-mono text-sm font-medium text-blue-600 dark:text-blue-400">
          404 · Case Study Not Found
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
          This engineering case study does not exist.
        </h1>
        <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400">
          It may have been moved or renamed. Return to the featured projects index to explore available case studies.
        </p>
        <Link
          href="/#projects"
          className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Projects
        </Link>
      </main>
      <Footer />
    </div>
  );
}
