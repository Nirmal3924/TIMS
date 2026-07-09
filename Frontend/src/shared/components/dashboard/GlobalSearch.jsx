import React, { useState, useEffect, useRef } from "react";
import { Search, X, Users, Briefcase, GraduationCap, Link2 } from "lucide-react";
import axios from "axios";
import { getAuthToken } from "@/services/api";

const GlobalSearch = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults(null);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      try {
        const token = getAuthToken();
        const res = await axios.get(`http://localhost:5000/api/v1/search?q=${encodeURIComponent(query)}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data?.success) {
          setResults(res.data.data);
        }
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  const hasResults = results && (
    (results.students?.length || 0) > 0 ||
    (results.trainers?.length || 0) > 0 ||
    (results.batches?.length || 0) > 0 ||
    (results.enrollments?.length || 0) > 0
  );

  return (
    <div className="relative w-full max-w-md">
      <div className="flex items-center bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2 w-full focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/30 transition">
        <Search size={16} className="text-slate-400 mr-2.5" />
        <input
          type="text"
          placeholder="Global Search students, trainers, batches..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="bg-transparent text-xs font-semibold text-slate-700 placeholder-slate-400 w-full outline-none"
          ref={inputRef}
        />
        {query && (
          <button 
            onClick={() => {
              setQuery("");
              setResults(null);
              setIsOpen(false);
            }}
            className="text-slate-450 hover:text-slate-700 focus:outline-none"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {isOpen && query.trim() && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute left-0 right-0 mt-2 bg-white rounded-3xl border border-slate-100 shadow-2xl z-50 p-4 max-h-[30rem] overflow-y-auto no-scrollbar animate-in fade-in duration-200">
            {loading ? (
              <div className="py-8 text-center text-xs text-slate-450 font-bold">
                Searching TIMS repository...
              </div>
            ) : !hasResults ? (
              <div className="py-8 text-center text-xs text-slate-450 font-bold">
                No matching records found.
              </div>
            ) : (
              <div className="space-y-4">
                {/* Students */}
                {results.students?.length > 0 && (
                  <div>
                    <h5 className="text-[10px] font-bold text-indigo-650 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                      <Users size={12} />
                      Students ({results.students.length})
                    </h5>
                    <div className="space-y-1.5">
                      {results.students.map(s => (
                        <div key={s.id} className="p-2 hover:bg-slate-50 rounded-xl transition text-xs flex justify-between items-center">
                          <div>
                            <p className="font-extrabold text-slate-800">{s.fullName}</p>
                            <p className="text-[10px] text-slate-500 font-semibold">{s.email} • {s.course}</p>
                          </div>
                          <span className="text-[9px] font-black uppercase text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{s.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Trainers */}
                {results.trainers?.length > 0 && (
                  <div>
                    <h5 className="text-[10px] font-bold text-amber-650 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                      <Briefcase size={12} />
                      Faculty Trainers ({results.trainers.length})
                    </h5>
                    <div className="space-y-1.5">
                      {results.trainers.map(t => (
                        <div key={t.id} className="p-2 hover:bg-slate-50 rounded-xl transition text-xs flex justify-between items-center">
                          <div>
                            <p className="font-extrabold text-slate-800">{t.fullName}</p>
                            <p className="text-[10px] text-slate-500 font-semibold">{t.email} • {t.specialization}</p>
                          </div>
                          <span className="text-[9px] font-black uppercase text-slate-450 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{t.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Batches */}
                {results.batches?.length > 0 && (
                  <div>
                    <h5 className="text-[10px] font-bold text-emerald-650 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                      <GraduationCap size={12} />
                      Active Batches ({results.batches.length})
                    </h5>
                    <div className="space-y-1.5">
                      {results.batches.map(b => (
                        <div key={b.id} className="p-2 hover:bg-slate-50 rounded-xl transition text-xs flex justify-between items-center">
                          <div>
                            <p className="font-extrabold text-slate-800">{b.name}</p>
                            <p className="text-[10px] text-slate-500 font-semibold">Code: {b.batchCode} • Room: {b.roomNumber || "N/A"}</p>
                          </div>
                          <span className="text-[9px] font-black uppercase text-slate-450 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{b.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Enrollments */}
                {results.enrollments?.length > 0 && (
                  <div>
                    <h5 className="text-[10px] font-bold text-purple-650 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                      <Link2 size={12} />
                      Enrollment Records ({results.enrollments.length})
                    </h5>
                    <div className="space-y-1.5">
                      {results.enrollments.map(e => (
                        <div key={e.id} className="p-2 hover:bg-slate-50 rounded-xl transition text-xs flex justify-between items-center">
                          <div>
                            <p className="font-extrabold text-slate-800">{e.student?.fullName || "Student"}</p>
                            <p className="text-[10px] text-slate-500 font-semibold">{e.course?.name || "Course"}</p>
                          </div>
                          <span className="text-[9px] font-black uppercase text-slate-450 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{e.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default GlobalSearch;
