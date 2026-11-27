import type { Language } from "../types/hayah";
import { PythonExpertStudio } from "../components/PythonExpertStudio";

interface ExpertSystemPageProps {
  lang: Language;
}

export function ExpertSystemPage({ lang }: ExpertSystemPageProps) {
  return (
    <div>
      <PythonExpertStudio lang={lang} />
    </div>
  );
}
