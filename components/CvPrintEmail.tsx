'use client';

import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  CV_PREPARE_PRINT_EVENT,
  decodePrintContactEmail,
} from '@/lib/cv-print-contact';

interface CvPrintEmailProps {
  label: string;
}

export default function CvPrintEmail({ label }: CvPrintEmailProps) {
  const [printEmail, setPrintEmail] = useState<string | null>(null);

  useEffect(() => {
    const showForPrint = () => {
      flushSync(() => {
        setPrintEmail(decodePrintContactEmail());
      });
    };

    const hideAfterPrint = () => {
      setPrintEmail(null);
    };

    window.addEventListener(CV_PREPARE_PRINT_EVENT, showForPrint);
    window.addEventListener('beforeprint', showForPrint);
    window.addEventListener('afterprint', hideAfterPrint);

    return () => {
      window.removeEventListener(CV_PREPARE_PRINT_EVENT, showForPrint);
      window.removeEventListener('beforeprint', showForPrint);
      window.removeEventListener('afterprint', hideAfterPrint);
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
