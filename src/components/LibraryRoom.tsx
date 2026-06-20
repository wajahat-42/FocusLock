import React, { useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Plus, Eye, Sparkles, Book, Compass, Trash2 } from 'lucide-react';
import { Book as BookType, UserStats } from '../types';

interface LibraryRoomProps {
  books: BookType[];
  setBooks: React.Dispatch<React.SetStateAction<BookType[]>>;
  addXp: (amount: number) => void;
  triggerChallengeProgress: (challengeId: string, count: number) => void;
}

export default function LibraryRoom({ books, setBooks, addXp, triggerChallengeProgress }: LibraryRoomProps) {
  const [selectedBook, setSelectedBook] = useState<BookType | null>(null);
  
  // Custom theme choices for reading
  const [readingTheme, setReadingTheme] = useState<'light' | 'sepia' | 'dark' | 'zen'>('sepia');
  const [fontSize, setFontSize] = useState<number>(18);
  
  // Custom book creator inputs
  const [customTitle, setCustomTitle] = useState('');
  const [customAuthor, setCustomAuthor] = useState('');
  const [customContent, setCustomContent] = useState('');
  const [isAddingBook, setIsAddingBook] = useState(false);

  // Map theme name to css classes
  const themeClasses = {
    light: 'bg-stone-50 text-stone-900 border-stone-200',
    sepia: 'bg-amber-50/95 text-amber-950 border-amber-200/50',
    dark: 'bg-zinc-950 text-zinc-100 border-zinc-900',
    zen: 'bg-emerald-950/90 text-emerald-100 border-emerald-900/40'
  };

  const handleOpenBook = (bookId: string) => {
    const book = books.find(b => b.id === bookId);
    if (book) {
      setSelectedBook(book);
    }
  };

  // Turn page
  const handlePageChange = (direction: 'next' | 'prev') => {
    if (!selectedBook) return;
    
    let newPage = selectedBook.currentPage;
    if (direction === 'next' && selectedBook.currentPage < selectedBook.pages.length - 1) {
      newPage += 1;
      
      // Award XP for expanding cognitive reserves (+5 XP)
      addXp(5);
      triggerChallengeProgress('chall-depth-reading', 1);
    } else if (direction === 'prev' && selectedBook.currentPage > 0) {
      newPage -= 1;
    }

    // Update active book page in local array
    const updatedBooks = books.map(b => {
      if (b.id === selectedBook.id) {
        return { ...b, currentPage: newPage };
      }
      return b;
    });

    setBooks(updatedBooks);
    setSelectedBook({ ...selectedBook, currentPage: newPage });
  };

  // Create custom pasted book
  const handleCreateCustomBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle || !customContent) {
      alert("Please provide at least a title and draft contents.");
      return;
    }

    // Slice raw content into 350-character chunks representing pages
    const words = customContent.split(/\s+/);
    const pages: string[] = [];
    let currentPageWords: string[] = [];

    for (const word of words) {
      currentPageWords.push(word);
      if (currentPageWords.length >= 100) { // roughly 100 words per page view
        pages.push(currentPageWords.join(' '));
        currentPageWords = [];
      }
    }
    if (currentPageWords.length > 0) {
      pages.push(currentPageWords.join(' '));
    }

    const newBook: BookType = {
      id: `custom-${Date.now()}`,
      title: customTitle,
      author: customAuthor || "Independent Mind",
      category: "Personal Discipline",
      pages: pages.length > 0 ? pages : ["Empty book shell."],
      currentPage: 0
    };

    setBooks(prev => [...prev, newBook]);
    
    // Reset uploader inputs
    setCustomTitle('');
    setCustomAuthor('');
    setCustomContent('');
    setIsAddingBook(false);
    alert(`📚 Successfully loaded "${newBook.title}" into FocusLock Sandboxed Reader!`);
  };

  const handleDeleteBook = (bookId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (bookId.startsWith('custom-') && confirm("Delete this book from local storage?")) {
      setBooks(prev => prev.filter(b => b.id !== bookId));
      if (selectedBook?.id === bookId) {
        setSelectedBook(null);
      }
    } else if (!bookId.startsWith('custom-')) {
      alert("Built-in classic philosophy text can't be deleted.");
    }
  };

  return (
    <div className="space-y-6" id="library-room">
      {selectedBook ? (
        /* --- ACTIVE READER SPREAD VIEWPORT --- */
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 items-center justify-between border-b border-[#222222] pb-3">
            <button
              onClick={() => setSelectedBook(null)}
              className="bg-[#111111] border border-[#222222] text-slate-300 px-4 py-2 rounded-xl text-xs font-semibold hover:text-white flex items-center gap-1.5 transition active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" /> Return to Library
            </button>
            <div className="font-sans text-sm text-slate-400">
              <span className="text-white font-medium">{selectedBook.title}</span> — {selectedBook.author}
            </div>

            {/* Typography tuning utilities */}
            <div className="flex gap-2.5 items-center">
              {/* background preset */}
              <div className="flex bg-[#0A0A0A] p-1 border border-[#222222] rounded-lg">
                <button 
                  onClick={() => setReadingTheme('sepia')} 
                  className={`w-5 h-5 rounded-full bg-[#fdf6e3] border ${readingTheme === 'sepia' ? 'border-amber-500 scale-110' : 'border-transparent'}`}
                  title="Sepia"
                />
                <button 
                  onClick={() => setReadingTheme('light')} 
                  className={`w-5 h-5 rounded-full bg-stone-100 border ml-1 ${readingTheme === 'light' ? 'border-indigo-500 scale-110' : 'border-transparent'}`}
                  title="White"
                />
                <button 
                  onClick={() => setReadingTheme('dark')} 
                  className={`w-5 h-5 rounded-full bg-zinc-950 border ml-1 ${readingTheme === 'dark' ? 'border-zinc-400 scale-110' : 'border-transparent'}`}
                  title="True Black"
                />
                <button 
                  onClick={() => setReadingTheme('zen')} 
                  className={`w-5 h-5 rounded-full bg-[#0a2e1d] border ml-1 ${readingTheme === 'zen' ? 'border-emerald-400 scale-110' : 'border-transparent'}`}
                  title="Zen Green"
                />
              </div>

              {/* font magnitude keys */}
              <div className="flex gap-1.5 p-1 bg-[#0A0A0A] border border-[#222222] rounded-lg text-xs font-mono">
                <button 
                  onClick={() => setFontSize(prev => Math.max(14, prev - 2))} 
                  className="px-2 py-0.5 rounded text-slate-400 hover:text-white"
                >
                  A-
                </button>
                <button 
                  onClick={() => setFontSize(prev => Math.min(26, prev + 2))} 
                  className="px-2 py-0.5 rounded text-slate-300 hover:text-white"
                >
                  A+
                </button>
              </div>
            </div>
          </div>

          {/* Core Page view */}
          <div className={`p-6 md:p-10 rounded-3xl border shadow-xl min-h-[350px] transition-all relative ${themeClasses[readingTheme]}`}>
            <div className="absolute top-4 right-4 text-[10px] font-mono tracking-wider opacity-60">
              {selectedBook.category}
            </div>
            
            <p 
              className="leading-relaxed whitespace-pre-line select-text" 
              style={{ fontSize: `${fontSize}px` }}
            >
              {selectedBook.pages[selectedBook.currentPage]}
            </p>
          </div>

           {/* Pagers */}
          <div className="flex justify-between items-center text-sm font-mono text-slate-400 px-2 mt-4">
            <button
               onClick={() => handlePageChange('prev')}
              disabled={selectedBook.currentPage === 0}
              className="bg-[#0A0A0A] hover:bg-[#111111] border border-[#222222] text-slate-300 disabled:opacity-40 px-4 py-2.5 rounded-xl flex items-center gap-1 transition-all disabled:pointer-events-none active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>

            <span>
              Page <span className="text-white font-bold">{selectedBook.currentPage + 1}</span> of <span className="text-slate-500">{selectedBook.pages.length}</span>
            </span>

            <button
              onClick={() => handlePageChange('next')}
              disabled={selectedBook.currentPage === selectedBook.pages.length - 1}
              className="bg-[#0A0A0A] hover:bg-[#111111] border border-[#222222] text-slate-300 disabled:opacity-40 px-4 py-2.5 rounded-xl flex items-center gap-1 transition-all disabled:pointer-events-none active:scale-95"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-[10px] text-center text-slate-500 font-mono mt-4">
            💡 Reading Aurelius and Seneca page-by-page earns <span className="text-amber-400 font-bold">+5 Focus XP</span> per page read first-time. Rebuild your neurons!
          </div>
        </div>
      ) : (
        /* --- LIBRARY CATALOG AND CREATOR --- */
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold font-display text-white">Focus Reading Room</h3>
              <p className="text-xs text-slate-400 mt-0.5">Sandboxed offline-first library of wisdom files.</p>
            </div>
            <button
              onClick={() => setIsAddingBook(!isAddingBook)}
              className="bg-indigo-600 hover:bg-indigo-500 hover:text-white text-xs font-semibold py-2 px-4 rounded-xl shadow transition active:scale-95 flex items-center gap-1 text-white"
            >
              <Plus className="w-4 h-4" /> {isAddingBook ? "Browse Catalog" : "Paste E-Book"}
            </button>
          </div>

          {isAddingBook ? (
            /* Paste Book Form */
            <form onSubmit={handleCreateCustomBook} className="bg-[#0A0A0A] border border-[#222222] rounded-3xl p-6 space-y-4">
              <h3 className="text-lg font-semibold font-display text-white">Import Custom Digital Manuscript</h3>
              <p className="text-xs text-slate-400">
                Pasting clean txt, transcripts, or articles organizes content into page blocks to read during focus locks.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-mono text-slate-300">Book/Script Title *</label>
                  <input
                    type="text"
                    required
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="e.g. Letters to Lucilius Draft"
                    className="w-full bg-[#111111] border border-[#222222] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-mono text-slate-300">Author Name</label>
                  <input
                    type="text"
                    value={customAuthor}
                    onChange={(e) => setCustomAuthor(e.target.value)}
                    placeholder="e.g. Seneca the Younger"
                    className="w-full bg-[#111111] border border-[#222222] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-300">Draft Contents (Raw prose/text) *</label>
                <textarea
                  required
                  rows={8}
                  value={customContent}
                  onChange={(e) => setCustomContent(e.target.value)}
                  placeholder="Paste your classic text files, articles, transcripts, books, or essays here..."
                  className="w-full bg-[#111111] border border-[#222222] rounded-xl p-3.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-4 rounded-xl text-sm transition active:scale-95"
              >
                Assemble & Publish in Library
              </button>
            </form>
          ) : (
            /* Digital Catalog Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {books.map(book => {
                const percentRead = Math.round((book.currentPage / (book.pages.length - 1 || 1)) * 100);
                const isCustom = book.id.startsWith('custom-');
                
                return (
                  <div
                    key={book.id}
                    onClick={() => handleOpenBook(book.id)}
                    className="bg-[#111111] border border-[#222222] hover:border-[#333333] rounded-2xl p-5 flex gap-4 cursor-pointer group transition duration-300 shadow hover:shadow-lg relative overflow-hidden"
                  >
                    <div className="w-12 h-16 shrink-0 bg-gradient-to-br from-indigo-950/80 via-indigo-900/60 to-slate-900/40 border border-indigo-400/20 rounded-lg flex flex-col items-center justify-center p-2 text-center group-hover:scale-105 transition-all">
                      <BookOpen className="w-6 h-6 text-indigo-400 mb-1" />
                      <span className="text-[7px] font-mono uppercase tracking-tight text-indigo-300 leading-none">AURELIUS</span>
                    </div>

                    <div className="flex-1 flex flex-col justify-between space-y-2">
                      <div className="space-y-1">
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-mono tracking-wider text-indigo-400 font-semibold uppercase">
                            {book.category}
                          </span>
                          {isCustom && (
                            <button
                              onClick={(e) => handleDeleteBook(book.id, e)}
                              className="text-slate-500 hover:text-rose-400 p-1"
                              title="Delete booklet"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <h4 className="font-semibold text-white group-hover:text-indigo-400 font-display transition text-sm leading-tight">
                          {book.title}
                        </h4>
                        <div className="text-[11px] text-slate-400">{book.author}</div>
                      </div>

                      {/* Reading Progress indicator */}
                      <div className="space-y-1.5 pt-2">
                        <div className="flex justify-between text-[10px] font-mono text-slate-500">
                          <span>{book.currentPage + 1} / {book.pages.length} Pages</span>
                          <span>{percentRead}% read</span>
                        </div>
                        <div className="w-full bg-[#0A0A0A] h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                            style={{ width: `${percentRead}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
