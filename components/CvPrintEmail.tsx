'use client';

import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  CANDIDATE_EMAIL_CHANGED_EVENT,
  CV_PREPARE_PRINT_EVENT,
  readStoredPrintContactEmail,
} from '@/lib/cv-print-contact';

interface CvPrintEmailProps {
  label: string;
}

export default function CvPrintEmail({ label }: CvPrintEmailProps) {
  const [printEmail, setPrintEmail] = useState<string | null>(null);

  useEffect(() => {
    const showForPrint = () => {
      const stored = readStoredPrintContactEmail();
      flushSync(() => {
        setPrintEmail(stored || null);
      });
    };

    const hideAfterPrint = () => {
      setPrintEmail(null);
    };

    window.addEventListener(CV_PREPARE_PRINT_EVENT, showForPrint);
    window.addEventListener('beforeprint', showForPrint);
    window.addEventListener('afterprint', hideAfterPrint);
    window.addEventListener(CANDIDATE_EMAIL_CHANGED_EVENT, hideAfterPrint);

    return () => {
      window.removeEventListener(CV_PREPARE_PRINT_EVENT, showForPrint);
      window.removeEventListener('beforeprint', showForPrint);
      window.removeEventListener('afterprint', hideAfterPrint);
      window.removeEventListener(CANDIDATE_EMAIL_CHANGED_EVENT, hideAfterPrint);
    };
  }, []);

  if (!printEmail) {
    return null;
  }

  return (
    <div className="hidden print:flex print:flex-wrap print:gap-x-2">
      <dt className="font-semibold text-zinc-950">{label}:</dt>
      <dd>
        <a href={`mailto:${printEmail}`} className="text-blue-800">
          {printEmail}
        </a>
      </dd>
    </div>
  );
}
