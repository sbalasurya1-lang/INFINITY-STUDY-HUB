import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Search,
  Download,
  Layers,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  CheckCircle2,
  Bookmark,
  FileSpreadsheet,
  HelpCircle,
  X,
  BookOpen,
  Eye,
  EyeOff,
  Check,
  Flame,
  Lightbulb,
} from 'lucide-react';
import { UserProfile } from '../../types';

export interface StudyTableData {
  title: string;
  topic: string;
  description: string;
  columns: string[];
  rows: string[][];
  summary?: string;
  keyTakeaways?: string[];
}

interface InteractiveTableStudioProps {
  user: UserProfile;
  selectedGrade?: string;
  onSaveNote?: (title: string, content: string, subject: string, grade: string) => void;
}

// Built-in starter CBSE tables so students have rich data immediately
const PRESET_TABLES: Record<string, StudyTableData> = {
  history_freedom: {
    title: 'Milestones of Indian National Movement',
    topic: 'Indian Freedom Struggle (1857 – 1947)',
    description: 'Crucial events, dates, leadership, and national impact for CBSE History exams.',
    columns: ['Year / Date', 'Historical Milestone', 'Key Leaders Involved', 'Historical Impact & Significance'],
    rows: [
      ['1857', 'Revolt of 1857 (Sepoy Mutiny)', 'Mangal Pandey, Rani Lakshmibai, Bahadur Shah II', 'First War of Indian Independence; end of East India Company rule & start of British Crown rule.'],
      ['1885', 'Formation of Indian National Congress (INC)', 'A.O. Hume, W.C. Bonnerjee, Dadabhai Naoroji', 'First organized national political platform for Indian representation.'],
      ['1905', 'Partition of Bengal & Swadeshi Movement', 'Lord Curzon (Viceroy), Lal-Bal-Pal, Aurobindo Ghosh', 'Triggered boycott of British goods and widespread nationalist awakening.'],
      ['1919', 'Jallianwala Bagh Massacre & Rowlatt Act', 'General Dyer (Perpetrator), Dr. Saifuddin Kitchlew', 'Brutal firing on peaceful gathering; led Rabindranath Tagore to renounce knighthood.'],
      ['1920 – 1922', 'Non-Cooperation & Khilafat Movement', 'Mahatma Gandhi, Ali Brothers (Shaukat & Mohammad Ali)', 'First mass satyagraha; surrendered titles and boycotted British schools and courts.'],
      ['1930', 'Dandi March & Civil Disobedience Movement', 'Mahatma Gandhi, Sarojini Naidu, 78 Satyagrahis', '240-mile march to break salt law; made freedom movement international news.'],
      ['1942', 'Quit India Movement (August Kranti)', 'Mahatma Gandhi, Aruna Asaf Ali, Jayaprakash Narayan', '"Do or Die" call; widespread civil disobedience demanding immediate British withdrawal.'],
      ['August 15, 1947', 'Indian Independence & Partition', 'Jawaharlal Nehru, Sardar Patel, Lord Mountbatten', 'India gained sovereignty after 200 years of British colonial rule; tricolor unfurled.'],
    ],
    summary: 'Mastering these dates in chronological order will help score maximum marks in History timeline questions!',
    keyTakeaways: [
      'Chronology is tested frequently: 1857 -> 1885 -> 1905 -> 1919 -> 1920 -> 1930 -> 1942 -> 1947.',
      'Connect each movement with its immediate trigger (e.g., Salt Tax -> Dandi March).',
    ],
  },
  science_cells: {
    title: 'Plant Cell vs Animal Cell Comparison',
    topic: 'Cell Biology - Structural & Functional Distinctions',
    description: 'Clear distinction between plant and animal cells for CBSE Science exams.',
    columns: ['Feature / Organelle', 'Plant Cell', 'Animal Cell', 'Functional Reason'],
    rows: [
      ['Cell Wall', 'Present (Rigid, composed of Cellulose)', 'Absent', 'Provides structural rigidity and withstands hypotonic pressure in plants.'],
      ['Chloroplasts / Plastids', 'Present (Contains Chlorophyll)', 'Absent', 'Enables photosynthesis in autotrophic plant cells.'],
      ['Vacuoles', 'One large central permanent vacuole (up to 90% cell volume)', 'Small, numerous, temporary vacuoles', 'Maintains cell turgidity and hydrostatic pressure in plants.'],
      ['Shape / Structure', 'Definite, rigid rectangular / angular shape', 'Flexible, round or irregular shape', 'Cell wall holds plant cells in fixed matrix; animal cells need flexibility.'],
      ['Centrosomes / Centrioles', 'Absent in higher plants', 'Present (Near nucleus)', 'Organizes spindle fibers during animal cell mitosis.'],
      ['Lysosomes', 'Rare (Peroxisomes / vacuole perform function)', 'Present & abundant ("Suicide Bags")', 'Digests cellular waste and foreign pathogens in animal cells.'],
      ['Storage Carbohydrate', 'Stored as Starch grains', 'Stored as Glycogen granules', 'Starch is insolubly stored energy for plants; animals store glycogen in liver/muscles.'],
    ],
    summary: 'The 3 big unique markers for Plant Cells are: Cell Wall, Large Central Vacuole, and Chloroplasts!',
    keyTakeaways: [
      'Always remember: Plant cells have BOTH cell membrane AND cell wall.',
      'Animal cells lack cell walls to allow tissue flexibility and movement.',
    ],
  },
  geography_resources: {
    title: 'Class 8 Geography: Resources Classification',
    topic: 'Class 8 Geography - Renewable vs Non-Renewable Resources',
    description: 'Types, origins, exhaustibility, and sustainable development principles.',
    columns: ['Category / Type', 'Definition & Characteristics', 'CBSE Syllabus Examples', 'Conservation Strategy'],
    rows: [
      ['Renewable (Inexhaustible)', 'Resources that get renewed or replenished quickly by natural cycles', 'Solar energy, Wind energy, Hydroelectric power, Tidal energy', 'Harness with efficient solar panels and wind turbines.'],
      ['Non-Renewable (Exhaustible)', 'Resources with limited stock; takes millions of years to regenerate', 'Coal, Petroleum, Natural gas, Uranium, Iron ore', 'Adopt 3 Rs (Reduce, Reuse, Recycle) and switch to clean alternatives.'],
      ['Biotic Resources', 'Obtained from biosphere and have life', 'Forests, Crops, Wildlife, Fish, Livestock', 'Prevent overgrazing, check deforestation, and establish wildlife sanctuaries.'],
      ['Abiotic Resources', 'All non-living natural resources', 'Rocks, Minerals, Soils, Metals, Water bodies', 'Controlled mining, soil conservation, and rainwater harvesting.'],
      ['Ubiquitous Resources', 'Resources found everywhere on Earth', 'Air we breathe, Sunlight', 'Control air pollution and greenhouse gas emissions.'],
      ['Localized Resources', 'Resources found only in specific geographical pockets', 'Copper mines (Khetri), Iron ore (Chhota Nagpur Plateau)', 'Scientific extraction and reducing industrial wastage.'],
    ],
    summary: 'Sustainable development means meeting current needs without compromising future generations!',
    keyTakeaways: [
      'Time and technology are the two most important factors that turn substances into resources.',
      'Resource conservation is vital to prevent severe energy crises.',
    ],
  },
  civics_rights: {
    title: 'Fundamental Rights in Indian Constitution',
    topic: 'CBSE Civics - Part III of the Constitution (Articles 12-35)',
    description: 'The six fundamental rights guaranteed to all Indian citizens.',
    columns: ['Fundamental Right', 'Constitutional Articles', 'Key Protections Guaranteed', 'Notable Exceptions / Notes'],
    rows: [
      ['Right to Equality', 'Articles 14 – 18', 'Equality before law, prohibition of discrimination, abolition of untouchability & titles', 'Special provisions allowed for women, children, and socially backward classes.'],
      ['Right to Freedom', 'Articles 19 – 22', 'Freedom of speech, assembly, movement, residence, profession, and Right to Life (Art. 21)', 'Reasonable restrictions apply for national security and public order.'],
      ['Right against Exploitation', 'Articles 23 – 24', 'Prohibition of human trafficking, forced labor (begar), and child labor below age 14', 'Strictly enforced under Child Labour Prohibition Act.'],
      ['Right to Freedom of Religion', 'Articles 25 – 28', 'Freedom of conscience, professing, practicing, and propagating religion', 'India has no state religion (Secular Republic); subject to public morality.'],
      ['Cultural & Educational Rights', 'Articles 29 – 30', 'Protection of language, script, culture of minorities; right to establish institutions', 'Preserves cultural diversity of religious and linguistic minority communities.'],
      ['Right to Constitutional Remedies', 'Article 32', 'Right to move Supreme Court via Writs (Habeas Corpus, Mandamus, etc.)', 'Dr. B.R. Ambedkar called Article 32 the "Heart and Soul of the Constitution".'],
    ],
    summary: 'Right to Education (Article 21A) guarantees free and compulsory education for ages 6 to 14!',
    keyTakeaways: [
      'Fundamental Rights are justiciable (enforceable by courts).',
      'Article 32 allows citizens to appeal directly to the Supreme Court if rights are violated.',
    ],
  },
};

export const InteractiveTableStudio: React.FC<InteractiveTableStudioProps> = ({
  user,
  selectedGrade = 'Class 8',
  onSaveNote,
}) => {
  const [topicInput, setTopicInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentTable, setCurrentTable] = useState<StudyTableData>(PRESET_TABLES.history_freedom);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortColumnIndex, setSortColumnIndex] = useState<number | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  
  // Flashcard Mode State
  const [isFlashcardMode, setIsFlashcardMode] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState<Record<number, boolean>>({});
  
  // Feedback states
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Generate Table via Gemini API
  const handleGenerateTable = async (topicToGenerate?: string) => {
    const topic = (topicToGenerate || topicInput).trim();
    if (!topic || isGenerating) return;

    setIsGenerating(true);
    try {
      const response = await fetch('/api/table/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          grade: selectedGrade,
          subject: 'General Studies',
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.table && data.table.columns && data.table.rows) {
        setCurrentTable(data.table);
        setSortColumnIndex(null);
        setSearchTerm('');
        setCurrentCardIndex(0);
        setIsCardFlipped(false);
        setMasteredCards({});
        showToast(`✨ Generated interactive study table for "${topic}"!`);
      } else {
        throw new Error(data.error || 'Failed to generate table data.');
      }
    } catch (err: any) {
      console.error('Table generation failed:', err);
      showToast('⚠️ Could not generate table. Using syllabus sample.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle preset selection
  const handleSelectPreset = (key: string) => {
    const preset = PRESET_TABLES[key];
    if (preset) {
      setCurrentTable(preset);
      setSortColumnIndex(null);
      setSearchTerm('');
      setCurrentCardIndex(0);
      setIsCardFlipped(false);
      setMasteredCards({});
      showToast(`Loaded "${preset.title}"`);
    }
  };

  // Interactive Sorting Handler
  const handleSort = (colIndex: number) => {
    if (sortColumnIndex === colIndex) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        // Reset sort
        setSortColumnIndex(null);
        setSortDirection('asc');
      }
    } else {
      setSortColumnIndex(colIndex);
      setSortDirection('asc');
    }
  };

  // Filter & Sort Rows
  const filteredAndSortedRows = useMemo(() => {
    let rows = [...currentTable.rows];

    // Filter by search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      rows = rows.filter((row) =>
        row.some((cell) => cell.toLowerCase().includes(q))
      );
    }

    // Sort rows if column selected
    if (sortColumnIndex !== null && sortColumnIndex < currentTable.columns.length) {
      rows.sort((a, b) => {
        const valA = (a[sortColumnIndex] || '').trim();
        const valB = (b[sortColumnIndex] || '').trim();

        // Check if values are numeric/year
        const numA = parseFloat(valA.replace(/[^0-9.-]/g, ''));
        const numB = parseFloat(valB.replace(/[^0-9.-]/g, ''));

        if (!isNaN(numA) && !isNaN(numB) && !valA.includes(' ') && !valB.includes(' ')) {
          return sortDirection === 'asc' ? numA - numB : numB - numA;
        }

        return sortDirection === 'asc'
          ? valA.localeCompare(valB, undefined, { numeric: true, sensitivity: 'base' })
          : valB.localeCompare(valA, undefined, { numeric: true, sensitivity: 'base' });
      });
    }

    return rows;
  }, [currentTable, searchTerm, sortColumnIndex, sortDirection]);

  // Export Table to CSV
  const handleExportCSV = () => {
    if (!currentTable || !currentTable.columns || currentTable.columns.length === 0) return;

    const escapeCsv = (str: string) => {
      const text = String(str || '').replace(/"/g, '""');
      return `"${text}"`;
    };

    const headerLine = currentTable.columns.map(escapeCsv).join(',');
    const rowLines = filteredAndSortedRows.map((row) =>
      row.map(escapeCsv).join(',')
    );

    const csvContent = [headerLine, ...rowLines].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    const cleanFilename = (currentTable.title || 'study-table')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .slice(0, 40);

    link.setAttribute('href', url);
    link.setAttribute('download', `${cleanFilename}_cbse_notes.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('📥 Table downloaded as CSV file!');
  };

  // Save Table to Notes
  const handleSaveToNotes = () => {
    if (!onSaveNote) return;

    let markdownTable = `| ${currentTable.columns.join(' | ')} |\n`;
    markdownTable += `| ${currentTable.columns.map(() => '---').join(' | ')} |\n`;
    currentTable.rows.forEach((r) => {
      markdownTable += `| ${r.join(' | ')} |\n`;
    });

    const noteContent = `# 📊 ${currentTable.title}
**Topic**: ${currentTable.topic}
**Grade**: ${selectedGrade}
**Generated on**: ${new Date().toLocaleDateString()}

${currentTable.description}

---

## 📋 Interactive Study Grid
${markdownTable}

---

## 💡 Key Takeaways & Exam Tips
${currentTable.summary ? `> **Summary**: ${currentTable.summary}\n\n` : ''}
${(currentTable.keyTakeaways || []).map((t) => `- ${t}`).join('\n')}

---
*Created with Table LIVE Studio on Infinity study . hub*
`;

    onSaveNote(
      `📊 ${currentTable.title}`,
      noteContent,
      'General Studies',
      selectedGrade
    );

    setSaveSuccess(true);
    showToast('📝 Saved table to your CBSE Study Notes!');
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Flashcard Controls
  const totalCards = filteredAndSortedRows.length;
  const currentCardRow = filteredAndSortedRows[currentCardIndex] || currentTable.rows[0];

  const handleNextCard = useCallback(() => {
    if (totalCards === 0) return;
    setIsCardFlipped(false);
    setCurrentCardIndex((prev) => (prev + 1) % totalCards);
  }, [totalCards]);

  const handlePrevCard = useCallback(() => {
    if (totalCards === 0) return;
    setIsCardFlipped(false);
    setCurrentCardIndex((prev) => (prev - 1 + totalCards) % totalCards);
  }, [totalCards]);

  const handleShuffleDeck = () => {
    setIsCardFlipped(false);
    setCurrentCardIndex(Math.floor(Math.random() * totalCards));
    showToast('🔀 Deck shuffled!');
  };

  // Keyboard navigation for Flashcards
  useEffect(() => {
    if (!isFlashcardMode) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['input', 'textarea'].includes((e.target as HTMLElement)?.tagName?.toLowerCase())) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextCard();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevCard();
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setIsCardFlipped((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFlashcardMode, handleNextCard, handlePrevCard]);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 px-4 py-3 bg-purple-900/90 text-purple-100 rounded-2xl border border-purple-400/40 shadow-2xl backdrop-blur-md flex items-center space-x-2 text-xs font-bold animate-in fade-in slide-in-from-top-4 duration-200">
          <Lightbulb size={16} className="text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ===================================================================== */}
      {/* AI Table Generation Bar */}
      {/* ===================================================================== */}
      <div className="bg-[#0e152a]/90 border border-purple-800/50 rounded-3xl p-5 sm:p-6 shadow-xl backdrop-blur-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white shadow-md">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center space-x-2">
                <span>Dynamic AI Study Table Studio</span>
                <span className="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-[10px] uppercase tracking-wider font-extrabold border border-pink-500/30">
                  Interactive Live
                </span>
              </h2>
              <p className="text-xs text-purple-300/80 font-medium">
                Type any CBSE syllabus topic to generate comparison tables, sortable grids, and interactive flashcard decks.
              </p>
            </div>
          </div>

          {/* Preset Quick Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-bold text-purple-300/70">Presets:</span>
            <button
              onClick={() => handleSelectPreset('history_freedom')}
              className="px-2.5 py-1 rounded-lg bg-purple-900/40 hover:bg-purple-800/60 border border-purple-700/40 text-[11px] font-bold text-purple-200 transition"
            >
              🏛️ Freedom Struggle
            </button>
            <button
              onClick={() => handleSelectPreset('science_cells')}
              className="px-2.5 py-1 rounded-lg bg-purple-900/40 hover:bg-purple-800/60 border border-purple-700/40 text-[11px] font-bold text-purple-200 transition"
            >
              🔬 Plant vs Animal Cells
            </button>
            <button
              onClick={() => handleSelectPreset('geography_resources')}
              className="px-2.5 py-1 rounded-lg bg-purple-900/40 hover:bg-purple-800/60 border border-purple-700/40 text-[11px] font-bold text-purple-200 transition"
            >
              🌍 Resources
            </button>
            <button
              onClick={() => handleSelectPreset('civics_rights')}
              className="px-2.5 py-1 rounded-lg bg-purple-900/40 hover:bg-purple-800/60 border border-purple-700/40 text-[11px] font-bold text-purple-200 transition"
            >
              ⚖️ Rights
            </button>
          </div>
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleGenerateTable();
          }}
          className="flex flex-col sm:flex-row items-center gap-2.5"
        >
          <div className="relative flex-1 w-full">
            <input
              type="text"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder="e.g., Important dates in Indian History, Differences between mitosis and meiosis, Chemical valencies..."
              disabled={isGenerating}
              className="w-full pl-4 pr-10 py-3 bg-[#080d1c] border border-purple-700/60 rounded-2xl text-xs sm:text-sm text-white placeholder-purple-400/50 focus:outline-none focus:ring-2 focus:ring-pink-500/60 focus:border-pink-500 transition shadow-inner disabled:opacity-50"
            />
            {topicInput && (
              <button
                type="button"
                onClick={() => setTopicInput('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-400 hover:text-white p-1"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isGenerating || !topicInput.trim()}
            className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 hover:from-pink-400 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-xs sm:text-sm rounded-2xl shadow-lg transition-all transform active:scale-95 flex items-center justify-center space-x-2 shrink-0 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Structuring Table...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>Generate Table</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* ===================================================================== */}
      {/* Active Table Header & Controls Bar */}
      {/* ===================================================================== */}
      <div className="bg-[#0b1123] border border-purple-800/40 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-purple-800/30">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold uppercase">
                {currentTable.topic}
              </span>
              <span className="text-xs text-purple-400/80 font-mono">
                {currentTable.rows.length} Rows • {currentTable.columns.length} Columns
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {currentTable.title}
            </h3>
            <p className="text-xs sm:text-sm text-purple-200/70 font-medium">
              {currentTable.description}
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center flex-wrap gap-2.5">
            {/* Flashcard Mode Toggle */}
            <button
              onClick={() => {
                setIsFlashcardMode((prev) => !prev);
                setIsCardFlipped(false);
              }}
              className={`px-4 py-2.5 rounded-2xl text-xs font-black transition flex items-center space-x-2 cursor-pointer shadow-md ${
                isFlashcardMode
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white ring-2 ring-pink-400/40'
                  : 'bg-purple-900/40 hover:bg-purple-800/60 text-purple-200 border border-purple-700/50'
              }`}
            >
              <Layers size={15} />
              <span>{isFlashcardMode ? 'Grid View' : 'Study as Flashcards'}</span>
            </button>

            {/* CSV Download Button */}
            <button
              onClick={handleExportCSV}
              className="px-4 py-2.5 rounded-2xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-black transition flex items-center space-x-2 cursor-pointer shadow-md"
              title="Export current table to CSV file"
            >
              <Download size={15} />
              <span>Download CSV</span>
            </button>

            {/* Save to Notes */}
            {onSaveNote && (
              <button
                onClick={handleSaveToNotes}
                className="px-3.5 py-2.5 rounded-2xl bg-purple-900/40 hover:bg-purple-800/60 border border-purple-700/50 text-purple-200 text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer shadow-md"
                title="Save Table into CBSE Notes"
              >
                {saveSuccess ? (
                  <>
                    <Check size={14} className="text-emerald-400" />
                    <span className="text-emerald-300">Saved!</span>
                  </>
                ) : (
                  <>
                    <Bookmark size={14} />
                    <span>Save Note</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* =================================================================== */}
        {/* FLASHCARD MODE */}
        {/* =================================================================== */}
        {isFlashcardMode ? (
          <div className="space-y-6 pt-2">
            {/* Flashcard Header Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-xs font-black text-purple-200">
                  Card {totalCards > 0 ? currentCardIndex + 1 : 0} of {totalCards}
                </span>
                <div className="w-32 sm:w-48 h-2 bg-purple-950 rounded-full overflow-hidden border border-purple-800/50">
                  <div
                    className="h-full bg-gradient-to-r from-pink-500 to-purple-500 transition-all duration-300"
                    style={{
                      width: totalCards > 0 ? `${((currentCardIndex + 1) / totalCards) * 100}%` : '0%',
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handleShuffleDeck}
                  className="px-3 py-1.5 rounded-xl bg-purple-900/40 hover:bg-purple-800/60 text-purple-200 text-xs font-bold flex items-center space-x-1 border border-purple-700/40"
                  title="Shuffle Cards"
                >
                  <Shuffle size={13} />
                  <span>Shuffle</span>
                </button>
                <button
                  onClick={() => {
                    setCurrentCardIndex(0);
                    setIsCardFlipped(false);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-purple-900/40 hover:bg-purple-800/60 text-purple-200 text-xs font-bold flex items-center space-x-1 border border-purple-700/40"
                  title="Restart Deck"
                >
                  <RotateCcw size={13} />
                  <span>Restart</span>
                </button>
              </div>
            </div>

            {/* 3D Flip Card Container */}
            {totalCards > 0 && currentCardRow ? (
              <div className="flex flex-col items-center">
                <div
                  onClick={() => setIsCardFlipped((prev) => !prev)}
                  className="w-full max-w-2xl min-h-[280px] sm:min-h-[320px] rounded-3xl p-6 sm:p-8 cursor-pointer transition-all duration-500 shadow-2xl relative flex flex-col justify-between select-none bg-gradient-to-br from-[#111a36] via-[#0c142c] to-[#070b19] border-2 border-purple-500/30 hover:border-pink-500/50 group"
                  style={{
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {/* Card Front Badge / Hint */}
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="px-3 py-1 rounded-full bg-pink-500/20 text-pink-300 font-black uppercase tracking-wider border border-pink-500/30">
                      {isCardFlipped ? '💡 Back / Key Details' : `🎯 Front / ${currentTable.columns[0] || 'Concept'}`}
                    </span>
                    <span className="text-purple-400 text-[11px] flex items-center space-x-1 opacity-70 group-hover:opacity-100 transition">
                      {isCardFlipped ? <EyeOff size={13} /> : <Eye size={13} />}
                      <span>Tap to flip (Spacebar)</span>
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="my-6 flex-1 flex flex-col justify-center">
                    {!isCardFlipped ? (
                      <div className="text-center space-y-3">
                        <div className="text-2xl sm:text-3xl font-black text-white leading-tight">
                          {currentCardRow[0]}
                        </div>
                        <p className="text-xs sm:text-sm text-purple-300/80 font-medium">
                          Can you recall the explanation, formula, or significance? Click or tap to reveal the answer!
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3 text-left animate-in fade-in zoom-in-95 duration-200">
                        <div className="text-base sm:text-lg font-black text-pink-300 border-b border-purple-800/50 pb-2">
                          {currentCardRow[0]}
                        </div>
                        <div className="space-y-2.5 text-xs sm:text-sm">
                          {currentTable.columns.slice(1).map((colName, idx) => (
                            <div key={idx} className="bg-purple-950/60 p-3 rounded-2xl border border-purple-800/40">
                              <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider block mb-0.5">
                                {colName}
                              </span>
                              <p className="text-purple-100 font-medium leading-relaxed">
                                {currentCardRow[idx + 1] || '—'}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bottom Footer on Card */}
                  <div className="flex items-center justify-between text-xs pt-3 border-t border-purple-800/30">
                    <span className="text-purple-400 font-mono text-[11px]">
                      {masteredCards[currentCardIndex] ? '✅ Mastered' : '⏳ Reviewing'}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setMasteredCards((prev) => ({
                          ...prev,
                          [currentCardIndex]: !prev[currentCardIndex],
                        }));
                      }}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition flex items-center space-x-1 ${
                        masteredCards[currentCardIndex]
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-white/5 hover:bg-white/10 text-purple-300'
                      }`}
                    >
                      <CheckCircle2 size={13} />
                      <span>{masteredCards[currentCardIndex] ? 'Marked Mastered' : 'Mark as Mastered'}</span>
                    </button>
                  </div>
                </div>

                {/* Card Navigation Controls */}
                <div className="flex items-center justify-center space-x-4 mt-6">
                  <button
                    onClick={handlePrevCard}
                    className="p-3 rounded-2xl bg-[#0f162c] hover:bg-purple-900/60 active:scale-95 text-white border border-purple-800/60 transition shadow-lg flex items-center space-x-1 cursor-pointer"
                    title="Previous Card (Left Arrow)"
                  >
                    <ChevronLeft size={20} />
                    <span className="text-xs font-bold pr-1">Prev</span>
                  </button>

                  <button
                    onClick={() => setIsCardFlipped((prev) => !prev)}
                    className="px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 active:scale-95 text-white text-xs font-black uppercase tracking-wider transition shadow-lg cursor-pointer"
                  >
                    Flip Card
                  </button>

                  <button
                    onClick={handleNextCard}
                    className="p-3 rounded-2xl bg-[#0f162c] hover:bg-purple-900/60 active:scale-95 text-white border border-purple-800/60 transition shadow-lg flex items-center space-x-1 cursor-pointer"
                    title="Next Card (Right Arrow)"
                  >
                    <span className="text-xs font-bold pl-1">Next</span>
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-purple-300 text-xs">
                No flashcards match your current filter. Clear search to see all cards.
              </div>
            )}
          </div>
        ) : (
          /* ================================================================= */
          /* INTERACTIVE DATA GRID TABLE VIEW */
          /* ================================================================= */
          <div className="space-y-4">
            {/* Search & Stats Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-purple-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Table rows, keywords, dates, formulas..."
                  className="w-full pl-9 pr-8 py-2.5 bg-[#070b19] border border-purple-800/60 rounded-xl text-xs text-white placeholder-purple-400/50 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-purple-400 hover:text-white p-1"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <div className="flex items-center space-x-2 text-xs text-purple-300/80 font-mono">
                <span>
                  Showing <strong>{filteredAndSortedRows.length}</strong> of {currentTable.rows.length} rows
                </span>
                {sortColumnIndex !== null && (
                  <button
                    onClick={() => setSortColumnIndex(null)}
                    className="px-2 py-0.5 rounded bg-purple-900/40 text-[11px] text-pink-300 hover:bg-purple-900/60 flex items-center space-x-1"
                    title="Reset sorting"
                  >
                    <X size={11} />
                    <span>Clear Sort</span>
                  </button>
                )}
              </div>
            </div>

            {/* Rendered Table Grid */}
            <div className="overflow-x-auto rounded-2xl border border-purple-800/50 bg-[#070b19] shadow-2xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-[#141f41] via-[#0f1731] to-[#0a1127] border-b border-purple-700/60 text-purple-200">
                    {currentTable.columns.map((col, idx) => {
                      const isSorted = sortColumnIndex === idx;
                      return (
                        <th
                          key={idx}
                          onClick={() => handleSort(idx)}
                          className="px-4 py-3.5 font-black uppercase tracking-wider cursor-pointer hover:bg-purple-800/30 transition select-none group"
                          title="Click to sort column"
                        >
                          <div className="flex items-center space-x-1.5">
                            <span className={isSorted ? 'text-amber-300' : 'text-purple-100'}>{col}</span>
                            <span className="text-purple-400 group-hover:text-white">
                              {isSorted ? (
                                sortDirection === 'asc' ? (
                                  <ArrowUp size={13} className="text-amber-400" />
                                ) : (
                                  <ArrowDown size={13} className="text-amber-400" />
                                )
                              ) : (
                                <ArrowUpDown size={12} className="opacity-40 group-hover:opacity-100" />
                              )}
                            </span>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/40 font-normal">
                  {filteredAndSortedRows.length > 0 ? (
                    filteredAndSortedRows.map((row, rowIdx) => (
                      <tr
                        key={rowIdx}
                        className="hover:bg-purple-950/40 transition duration-150 odd:bg-[#070b19] even:bg-[#0a0f22]"
                      >
                        {row.map((cell, cellIdx) => (
                          <td
                            key={cellIdx}
                            className={`px-4 py-3.5 leading-relaxed ${
                              cellIdx === 0
                                ? 'font-bold text-amber-300'
                                : 'text-purple-100/90'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={currentTable.columns.length}
                        className="text-center py-10 text-purple-400/80 text-xs"
                      >
                        No matching entries found for "{searchTerm}".
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Summary & Exam Takeaways */}
        {(currentTable.summary || (currentTable.keyTakeaways && currentTable.keyTakeaways.length > 0)) && (
          <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-purple-950/60 to-indigo-950/40 border border-purple-800/40 space-y-2">
            <div className="flex items-center space-x-2 text-amber-400 font-bold text-xs">
              <Lightbulb size={16} />
              <span>CBSE High-Yield Revision Note</span>
            </div>
            {currentTable.summary && (
              <p className="text-xs text-purple-100 leading-relaxed font-medium">
                {currentTable.summary}
              </p>
            )}
            {currentTable.keyTakeaways && currentTable.keyTakeaways.length > 0 && (
              <ul className="list-disc list-inside space-y-1 text-xs text-purple-200/90 pt-1">
                {currentTable.keyTakeaways.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
