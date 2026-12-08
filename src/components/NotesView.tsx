import React, { useState, useRef } from 'react';
import {
  Bookmark,
  Plus,
  Search,
  Trash2,
  Edit2,
  Download,
  Copy,
  Check,
  Tag,
  BookOpen,
  Lock,
  Sparkles,
  X,
  Upload,
  FileText,
  Mail
} from 'lucide-react';
import { Note, UserProfile } from '../types';
import { formatMathToHumanReadable } from '../lib/formatMath';
import { sendMailto, showToast } from '../lib/emailUtils';
import { useClass } from '../context/ClassContext';

interface NotesViewProps {
  user: UserProfile;
  notes: Note[];
  onSaveNote: (title: string, content: string, subject: string, grade: string) => void;
  onUpdateNote: (updatedNote: Note) => void;
  onDeleteNote: (id: string) => void;
  onOpenAuth: () => void;
  initialSubject?: string;
}

export const NotesView: React.FC<NotesViewProps> = ({
  user,
  notes,
  onSaveNote,
  onUpdateNote,
  onDeleteNote,
  onOpenAuth,
  initialSubject = 'All',
}) => {
  const { selectedClass } = useClass();
  const currentGrade = selectedClass || user.grade || 'Class 10';
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState(initialSubject);

  React.useEffect(() => {
    if (initialSubject && initialSubject !== selectedSubject) {
      setSelectedSubject(initialSubject);
    }
  }, [initialSubject, selectedSubject]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  // Form states
  const [titleInput, setTitleInput] = useState('');
  const [subjectInput, setSubjectInput] = useState('Mathematics');
  const [gradeInput, setGradeInput] = useState(currentGrade);
  const [contentInput, setContentInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileNameWithoutExt = file.name.replace(/\.[^/.]+$/, '').replace(/[_]/g, ' ');
    const reader = new FileReader();

    if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.md') || file.name.endsWith('.json')) {
      reader.onload = (event) => {
        const textContent = (event.target?.result as string) || '';
        const cleanedText = formatMathToHumanReadable(textContent);
        onSaveNote(fileNameWithoutExt, cleanedText, subjectInput === 'All' ? 'General' : subjectInput, currentGrade);
        showToast(`Note "${fileNameWithoutExt}" successfully imported and saved!`, 'success');
      };
      reader.readAsText(file);
    } else {
      // For images, PDFs, or docs
      onSaveNote(
        fileNameWithoutExt,
        `Document / File uploaded from device: ${file.name} (${(file.size / 1024).toFixed(1)} KB)\nFile format: ${file.type || 'Binary Document'}`,
        subjectInput === 'All' ? 'General' : subjectInput,
        currentGrade
      );
      showToast(`Note reference "${fileNameWithoutExt}" saved to workspace!`, 'success');
    }

    if (e.target) {
      e.target.value = '';
    }
  };

  const subjects = [
    'All',
    'Saved Plans',
    'Mathematics',
    'Science',
    'Computer Science',
    'Physics',
    'Chemistry',
    'Biology',
    'English',
    'Social Science',
    'General',
  ];

  if (!user.isSignedIn) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-white">
        <div className="bg-[#0e1631] border border-purple-800/40 rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-violet-500 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Lock size={32} className="text-white" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold mb-2">
            Gmail Sign In Required
          </h2>
          <p className="text-sm text-purple-200/80 max-w-lg mx-auto mb-6">
            Sign in with your Gmail ID to access your personal study notes workspace, store AI answers, and retrieve them anytime on any device.
          </p>
          <button
            onClick={onOpenAuth}
            className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-medium px-6 py-3 rounded-full shadow-lg shadow-purple-900/50 transition inline-flex items-center space-x-2"
          >
            <Sparkles size={18} />
            <span>Sign in with Gmail ID</span>
          </button>
        </div>
      </div>
    );
  }

  const filteredNotes = notes.filter((n) => {
    const matchesSearch =
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.content.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesSubject = false;
    if (selectedSubject === 'Saved Plans') {
      matchesSubject = n.subject === 'Saved Plans';
    } else if (selectedSubject === 'All') {
      matchesSubject = n.subject !== 'Saved Plans';
    } else {
      matchesSubject = n.subject === selectedSubject;
    }

    return matchesSearch && matchesSubject;
  });

  const handleOpenNewNote = () => {
    setEditingNote(null);
    setTitleInput('');
    setSubjectInput('Mathematics');
    setGradeInput(user.grade || selectedClass || 'Class 10');
    setContentInput('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (note: Note) => {
    setEditingNote(note);
    setTitleInput(note.title);
    setSubjectInput(note.subject);
    setGradeInput(note.grade);
    setContentInput(note.content);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim() || !contentInput.trim()) return;

    if (editingNote) {
      onUpdateNote({
        ...editingNote,
        title: titleInput.trim(),
        subject: subjectInput,
        grade: gradeInput,
        content: contentInput.trim(),
        updatedAt: new Date().toLocaleDateString(),
      });
    } else {
      onSaveNote(titleInput.trim(), contentInput.trim(), subjectInput, gradeInput);
    }

    setIsModalOpen(false);
  };

  const handleCopyNote = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadNote = (note: Note) => {
    const element = document.createElement('a');
    const file = new Blob([`# ${note.title}\nSubject: ${note.subject} | Grade: ${note.grade}\nDate: ${note.createdAt}\n\n${note.content}`], {
      type: 'text/plain',
    });
    element.href = URL.createObjectURL(file);
    element.download = `${note.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_notes.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleEmailNote = (note: Note) => {
    const subject = `Infinity Study Hub: ${note.title} (${note.subject} - ${note.grade})`;
    let body = `INFINITY STUDY . HUB - STUDY REVISION NOTE\n`;
    body += `==========================================\n\n`;
    body += `Title: ${note.title}\n`;
    body += `Subject: ${note.subject}\n`;
    body += `Class/Grade: ${note.grade}\n`;
    body += `Date Created: ${note.createdAt}\n\n`;
    body += `NOTE CONTENT:\n`;
    body += `-------------\n`;
    body += `${formatMathToHumanReadable(note.content)}\n\n`;
    body += `Keep learning with Infinity Study Hub ♾️`;

    sendMailto({
      recipientEmail: user.email,
      subject,
      bodyContent: body,
      customSuccessToast: 'Opening your email client to send note...',
    });
  };

  const handleEmailAllNotes = () => {
    if (filteredNotes.length === 0) {
      showToast('No notes available to email.', 'error');
      return;
    }

    const subject = `Infinity Study Hub: All Saved Study Notes (${selectedSubject})`;
    let body = `INFINITY STUDY . HUB - NOTES DIGEST\n`;
    body += `===================================\n\n`;
    body += `Total Notes: ${filteredNotes.length}\n`;
    body += `Subject Filter: ${selectedSubject}\n\n`;

    filteredNotes.forEach((n, idx) => {
      body += `[${idx + 1}] ${n.title} (${n.subject} - ${n.grade})\n`;
      body += `Date: ${n.createdAt}\n`;
      body += `Content:\n${formatMathToHumanReadable(n.content)}\n`;
      body += `------------------------------------\n\n`;
    });

    body += `\nStudy with Infinity Study Hub ♾️`;

    sendMailto({
      recipientEmail: user.email,
      subject,
      bodyContent: body,
      customSuccessToast: 'Opening your email client to send all notes...',
    });
  };

  return (
    <div id="tab-saved-notes" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 text-white">
      {/* Hidden File Input for uploading local notes from device */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept=".txt,.md,.doc,.docx,.pdf,.json,.png,.jpg,.jpeg"
        className="hidden"
      />

      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center space-x-2">
            <Bookmark className="text-purple-400" size={20} />
            <h2 className="text-2xl font-bold">Gmail Study Notes Space</h2>
          </div>
          <p className="text-xs text-purple-300/80 mt-1">
            Linked to <span className="font-semibold text-purple-200">{user.email}</span> · Access or save notes from your device anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <button
            onClick={() => setSelectedSubject('Saved Plans')}
            className={`font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition flex items-center justify-center space-x-2 shrink-0 shadow cursor-pointer ${
              selectedSubject === 'Saved Plans'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/30 ring-2 ring-amber-300'
                : 'bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 border border-amber-400/50'
            }`}
            title="View all saved Study & Exam Plans"
          >
            <Sparkles size={16} className={selectedSubject === 'Saved Plans' ? 'text-black' : 'text-amber-400'} />
            <span>Saved Plans ({notes.filter((n) => n.subject === 'Saved Plans').length})</span>
          </button>

          <button
            onClick={handleEmailAllNotes}
            className="bg-[#162042] hover:bg-purple-900/60 border border-purple-500/40 text-purple-200 hover:text-white font-medium text-xs sm:text-sm px-3.5 py-2.5 rounded-xl transition flex items-center justify-center space-x-2 shrink-0 shadow cursor-pointer"
            title="Email all notes to your inbox"
          >
            <Mail size={16} className="text-purple-300" />
            <span>Email Notes</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-[#162042] hover:bg-purple-900/60 border border-purple-500/40 text-purple-200 hover:text-white font-medium text-xs sm:text-sm px-4 py-2.5 rounded-xl transition flex items-center justify-center space-x-2 shrink-0 shadow cursor-pointer"
            title="Upload/Import notes or plans from your folder/device"
          >
            <Upload size={16} className="text-purple-300" />
            <span>Choose from Folder</span>
          </button>

          <button
            onClick={handleOpenNewNote}
            className="bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-lg shadow-purple-900/40 transition flex items-center justify-center space-x-2 shrink-0 cursor-pointer"
          >
            <Plus size={16} />
            <span>Create New Note</span>
          </button>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-[#0f1731] border border-purple-900/50 rounded-2xl p-4 mb-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 text-purple-400" size={16} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search notes by topic, formulas, or keywords..."
            className="w-full bg-[#152042] border border-purple-600/40 rounded-xl py-2 pl-10 pr-4 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-400"
          />
        </div>

        {/* Subject Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {subjects.map((subj) => {
            const isSavedPlan = subj === 'Saved Plans';
            const isSelected = selectedSubject === subj;

            return (
              <button
                key={subj}
                onClick={() => setSelectedSubject(subj)}
                className={`text-xs px-3 py-1.5 rounded-lg font-bold whitespace-nowrap transition flex items-center space-x-1 ${
                  isSelected
                    ? isSavedPlan
                      ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/30'
                      : 'bg-purple-600 text-white shadow'
                    : isSavedPlan
                    ? 'bg-amber-500/10 text-amber-300 border border-amber-400/50 hover:bg-amber-500/20'
                    : 'bg-[#141e40] text-purple-300 hover:bg-purple-900/40 border border-purple-900/40'
                }`}
              >
                {isSavedPlan && <Sparkles size={12} className={isSelected ? 'text-black' : 'text-amber-400'} />}
                <span>{subj}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className="bg-[#0e162e] border border-purple-900/40 rounded-2xl p-12 text-center text-purple-300">
          <BookOpen className="mx-auto text-purple-500/50 mb-3" size={40} />
          <h3 className="text-base font-semibold text-white mb-1">No study notes found</h3>
          <p className="text-xs text-purple-300/70 max-w-sm mx-auto mb-4">
            You can save any answer from Infinity Study AI directly during chat or click "Create New Note" to write custom revision notes.
          </p>
          <button
            onClick={handleOpenNewNote}
            className="text-xs bg-purple-700/60 hover:bg-purple-600 text-white px-4 py-2 rounded-lg transition"
          >
            + Create First Note
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredNotes.map((note) => (
            <div
              key={note.id}
              className="bg-[#0f1835] border border-purple-800/40 hover:border-purple-500/50 rounded-2xl p-5 shadow-xl transition flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-bold text-sm text-white leading-snug line-clamp-2">
                    {note.title}
                  </h3>
                  <div className="flex items-center space-x-1 shrink-0">
                    <button
                      onClick={() => handleOpenEdit(note)}
                      className="p-1 text-purple-400 hover:text-white transition"
                      title="Edit Note"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => onDeleteNote(note.id)}
                      className="p-1 text-purple-400 hover:text-red-400 transition"
                      title="Delete Note"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center space-x-2 mb-3">
                  <span className="text-[10px] font-semibold bg-purple-900/60 text-purple-300 px-2 py-0.5 rounded border border-purple-700/40 flex items-center space-x-1">
                    <Tag size={10} />
                    <span>{note.subject}</span>
                  </span>
                  <span className="text-[10px] font-semibold bg-violet-900/40 text-violet-300 px-2 py-0.5 rounded border border-violet-700/30">
                    {note.grade}
                  </span>
                </div>

                <p className="text-xs text-purple-200/80 leading-relaxed line-clamp-6 whitespace-pre-line bg-[#0b1126] p-3 rounded-xl border border-purple-900/30">
                  {formatMathToHumanReadable(note.content)}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-purple-900/40 flex items-center justify-between text-[11px] text-purple-400/70">
                <span>Created {note.createdAt}</span>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleEmailNote(note)}
                    className="p-1.5 hover:bg-purple-900/50 rounded text-purple-300 transition"
                    title="Send Note to Email"
                  >
                    <Mail size={13} />
                  </button>
                  <button
                    onClick={() => handleCopyNote(note.id, note.content)}
                    className="p-1.5 hover:bg-purple-900/50 rounded text-purple-300 transition"
                    title="Copy Note Content"
                  >
                    {copiedId === note.id ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
                  </button>
                  <button
                    onClick={() => handleDownloadNote(note)}
                    className="p-1.5 hover:bg-purple-900/50 rounded text-purple-300 transition"
                    title="Export as Text File"
                  >
                    <Download size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New/Edit Note Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="relative w-full max-w-lg bg-[#0e1631] border border-purple-500/40 rounded-2xl p-6 text-white shadow-2xl">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-purple-300 hover:text-white rounded-full"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold mb-4">
              {editingNote ? 'Edit Study Note' : 'Create New Study Note'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-purple-200 mb-1">
                  Note Title
                </label>
                <input
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="e.g. Quadratic Formula & Steps"
                  required
                  className="w-full bg-[#152042] border border-purple-600/40 rounded-xl py-2 px-3 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-purple-200 mb-1">
                    Subject
                  </label>
                  <select
                    value={subjectInput}
                    onChange={(e) => setSubjectInput(e.target.value)}
                    className="w-full bg-[#152042] border border-purple-600/40 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-purple-400"
                  >
                    {subjects.filter((s) => s !== 'All').map((s) => (
                      <option key={s} value={s} className="bg-[#0e1631]">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-purple-200 mb-1">
                    Grade / Class
                  </label>
                  <select
                    value={gradeInput}
                    onChange={(e) => setGradeInput(e.target.value)}
                    className="w-full bg-[#152042] border border-purple-600/40 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-purple-400"
                  >
                    {Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`).map((g) => (
                      <option key={g} value={g} className="bg-[#0e1631]">
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-purple-200 mb-1">
                  Note Content & Key Formulas
                </label>
                <textarea
                  value={contentInput}
                  onChange={(e) => setContentInput(e.target.value)}
                  placeholder="Write your study notes, definitions, steps, or formulas here..."
                  rows={6}
                  required
                  className="w-full bg-[#152042] border border-purple-600/40 rounded-xl p-3 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-400 custom-scrollbar"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs text-purple-300 hover:bg-purple-900/40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs px-5 py-2 rounded-xl shadow-lg transition"
                >
                  {editingNote ? 'Save Changes' : 'Save Note'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
