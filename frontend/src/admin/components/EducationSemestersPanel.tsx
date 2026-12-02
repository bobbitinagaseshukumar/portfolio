import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Calculator,
  Award,
} from 'lucide-react';
import {
  educationService,
  type EducationRecord,
  type AcademicSemester,
  type SemesterSubject,
} from '../../services/educationService';

interface EducationSemestersPanelProps {
  record: EducationRecord;
  onChange: (updated: EducationRecord) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const EducationSemestersPanel: React.FC<EducationSemestersPanelProps> = ({
  record,
  onChange,
  showToast,
}) => {
  const semesters = record.semesters || [];
  const [expandedSemId, setExpandedSemId] = useState<string | null>(semesters[0]?.id || null);

  const [semForm, setSemForm] = useState({
    semesterNumber: String(semesters.length + 1),
    title: '',
    academicYear: '',
    examType: 'Regular',
    gpaSgpa: '',
    resultStatus: 'Pass',
    examDate: '',
    notes: '',
  });

  const [subForms, setSubForms] = useState<
    Record<
      string,
      {
        subjectName: string;
        subjectCode: string;
        internalMarks: string;
        externalMarks: string;
        maxMarks: string;
        credits: string;
        grade: string;
        status: string;
      }
    >
  >({});

  const getSubForm = (semId: string) =>
    subForms[semId] || {
      subjectName: '',
      subjectCode: '',
      internalMarks: '',
      externalMarks: '',
      maxMarks: '100',
      credits: '3',
      grade: '',
      status: 'Pass',
    };

  const setSubField = (semId: string, field: string, value: string) => {
    setSubForms((prev) => ({
      ...prev,
      [semId]: { ...getSubForm(semId), [field]: value },
    }));
  };

  const handleAddSemester = async () => {
    if (!record.id) {
      showToast('Save this education record once before adding semesters to Neon PostgreSQL.', 'error');
      return;
    }
    if (!semForm.title.trim()) {
      showToast('Semester title is required (e.g. Semester 1).', 'error');
      return;
    }
    try {
      const created = await educationService.createSemester(record.id, {
        semesterNumber: Number(semForm.semesterNumber) || semesters.length + 1,
        title: semForm.title.trim(),
        academicYear: semForm.academicYear.trim(),
        examType: semForm.examType,
        gpaSgpa: Number(semForm.gpaSgpa || 0),
        resultStatus: semForm.resultStatus,
        examDate: semForm.examDate,
        notes: semForm.notes,
        isVisible: true,
      });
      onChange({ ...record, semesters: [...semesters, created] });
      setExpandedSemId(created.id);
      setSemForm({
        semesterNumber: String(semesters.length + 2),
        title: '',
        academicYear: '',
        examType: 'Regular',
        gpaSgpa: '',
        resultStatus: 'Pass',
        examDate: '',
        notes: '',
      });
      showToast(`Added "${created.title}" cleanly.`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to add semester', 'error');
    }
  };

  const handleDeleteSemester = async (semesterId: string) => {
    if (!record.id) return;
    try {
      await educationService.deleteSemester(record.id, semesterId);
      onChange({ ...record, semesters: semesters.filter((s) => s.id !== semesterId) });
      showToast('Semester deleted.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Failed to delete semester', 'error');
    }
  };

  const handleAddSubject = async (sem: AcademicSemester) => {
    if (!record.id) return;
    const f = getSubForm(sem.id);
    if (!f.subjectName.trim()) {
      showToast('Subject name is required.', 'error');
      return;
    }
    const internal = Math.max(0, Number(f.internalMarks || 0));
    const external = Math.max(0, Number(f.externalMarks || 0));
    const maxM = Math.max(1, Number(f.maxMarks || 100));
    try {
      const created = await educationService.addSubject(record.id, sem.id, {
        subjectName: f.subjectName.trim(),
        subjectCode: f.subjectCode.trim(),
        internalMarks: internal,
        externalMarks: external,
        maxMarks: maxM,
        obtainedMarks: Math.min(maxM, internal + external),
        credits: Number(f.credits || 0),
        grade: f.grade.trim(),
        status: f.status,
      });

      const nextSubs = [...(sem.subjects || []), created];
      const nextMax = nextSubs.reduce((sum, s) => sum + Number(s.maxMarks || 0), 0);
      const nextObt = nextSubs.reduce((sum, s) => sum + Number(s.obtainedMarks || 0), 0);
      const nextPct = nextMax > 0 ? Math.round((nextObt / nextMax) * 10000) / 100 : 0;

      const updatedSem: AcademicSemester = {
        ...sem,
        subjects: nextSubs,
        totalSubjects: nextSubs.length,
        maximumMarks: nextMax,
        obtainedMarks: nextObt,
        percentage: nextPct,
      };
      onChange({
        ...record,
        semesters: semesters.map((s) => (s.id === sem.id ? updatedSem : s)),
      });
      setSubForms((prev) => ({
        ...prev,
        [sem.id]: {
          subjectName: '',
          subjectCode: '',
          internalMarks: '',
          externalMarks: '',
          maxMarks: '100',
          credits: '3',
          grade: '',
          status: 'Pass',
        },
      }));
      showToast(`Subject "${created.subjectName}" added (Total: ${created.obtainedMarks}/${created.maxMarks}).`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to add subject', 'error');
    }
  };

  const handleDeleteSubject = async (sem: AcademicSemester, subjectId: string) => {
    if (!record.id) return;
    try {
      await educationService.deleteSubject(record.id, sem.id, subjectId);
      const nextSubs = (sem.subjects || []).filter((s: SemesterSubject) => s.id !== subjectId);
      const nextMax = nextSubs.reduce((sum, s) => sum + Number(s.maxMarks || 0), 0);
      const nextObt = nextSubs.reduce((sum, s) => sum + Number(s.obtainedMarks || 0), 0);
      const nextPct = nextMax > 0 ? Math.round((nextObt / nextMax) * 10000) / 100 : 0;

      onChange({
        ...record,
        semesters: semesters.map((s) =>
          s.id === sem.id
            ? {
                ...s,
                subjects: nextSubs,
                totalSubjects: nextSubs.length,
                maximumMarks: nextMax,
                obtainedMarks: nextObt,
                percentage: nextPct,
              }
            : s
        ),
      });
      showToast('Subject removed and semester total recalculated.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Failed to delete subject', 'error');
    }
  };

  return (
    <div className="space-y-5 pt-4 border-t border-[#E2E8F0]">
      <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-3">
        <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-2">
          <Award size={14} />
          <span>Add Semester / Academic Term Marks</span>
        </h4>
        {!record.id && (
          <p className="text-[11px] font-mono text-amber-600">
            Save this education record first to add semesters and subject marks to Neon PostgreSQL.
          </p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="number"
            min={1}
            placeholder="Sem #"
            value={semForm.semesterNumber}
            onChange={(e) => setSemForm({ ...semForm, semesterNumber: e.target.value })}
            className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono"
          />
          <input
            type="text"
            placeholder="Semester Title (e.g. Semester 1)"
            value={semForm.title}
            onChange={(e) => setSemForm({ ...semForm, title: e.target.value })}
            className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono"
          />
          <input
            type="text"
            placeholder="Academic Year (e.g. 2025-2026)"
            value={semForm.academicYear}
            onChange={(e) => setSemForm({ ...semForm, academicYear: e.target.value })}
            className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono"
          />
          <select
            value={semForm.examType}
            onChange={(e) => setSemForm({ ...semForm, examType: e.target.value })}
            className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono"
          >
            <option value="Regular">Regular</option>
            <option value="Supplementary">Supplementary</option>
            <option value="Improvement">Improvement</option>
          </select>
          <input
            type="number"
            step="0.01"
            placeholder="GPA / SGPA (e.g. 9.25)"
            value={semForm.gpaSgpa}
            onChange={(e) => setSemForm({ ...semForm, gpaSgpa: e.target.value })}
            className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono"
          />
          <select
            value={semForm.resultStatus}
            onChange={(e) => setSemForm({ ...semForm, resultStatus: e.target.value })}
            className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono"
          >
            <option value="Pass">Pass</option>
            <option value="Distinction">Pass with Distinction</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Reappear">Reappear</option>
          </select>
          <input
            type="date"
            value={semForm.examDate}
            onChange={(e) => setSemForm({ ...semForm, examDate: e.target.value })}
            className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono"
          />
          <button
            type="button"
            disabled={!record.id}
            onClick={handleAddSemester}
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-mono font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus size={13} />
            <span>Add Semester</span>
          </button>
        </div>
      </div>

      {/* Semester Accordion with Subject-Wise Marks */}
      <div className="space-y-3">
        {semesters.length === 0 ? (
          <p className="text-xs font-mono text-[#64748B] italic">No semester records entered yet.</p>
        ) : (
          semesters.map((sem) => {
            const isOpen = expandedSemId === sem.id;
            const sf = getSubForm(sem.id);
            return (
              <div key={sem.id} className="rounded-xl bg-white border border-[#E2E8F0] overflow-hidden">
                <div className="p-3.5 flex items-center justify-between gap-3 bg-[#F8FAFC]">
                  <button
                    type="button"
                    onClick={() => setExpandedSemId(isOpen ? null : sem.id)}
                    className="flex items-center gap-2 text-left min-w-0 cursor-pointer"
                  >
                    {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    <div>
                      <div className="text-xs font-mono font-bold text-[#0F172A] flex items-center gap-2 flex-wrap">
                        <span>{sem.title}</span>
                        <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px]">
                          {sem.examType}
                        </span>
                        {sem.gpaSgpa > 0 && (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px]">
                            SGPA: {sem.gpaSgpa}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded bg-white border border-[#E2E8F0] text-[#334155] text-[10px]">
                          {sem.obtainedMarks}/{sem.maximumMarks} ({sem.percentage}%)
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-[#64748B]">
                        {sem.academicYear || 'Current Term'} • {sem.totalSubjects} Subjects • {sem.resultStatus}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSemester(sem.id)}
                    className="p-1.5 text-[#64748B] hover:text-rose-600 rounded-lg"
                    title="Delete semester"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                {isOpen && (
                  <div className="p-4 space-y-4 border-t border-[#E2E8F0]">
                    {/* Add Subject Row */}
                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 bg-[#F8FAFC] p-3 rounded-lg border border-[#E2E8F0]">
                      <input
                        type="text"
                        placeholder="Subject Name *"
                        value={sf.subjectName}
                        onChange={(e) => setSubField(sem.id, 'subjectName', e.target.value)}
                        className="col-span-2 px-2.5 py-1.5 rounded bg-white border border-[#E2E8F0] text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Code (CS101)"
                        value={sf.subjectCode}
                        onChange={(e) => setSubField(sem.id, 'subjectCode', e.target.value)}
                        className="px-2.5 py-1.5 rounded bg-white border border-[#E2E8F0] text-xs font-mono"
                      />
                      <input
                        type="number"
                        placeholder="Internal"
                        value={sf.internalMarks}
                        onChange={(e) => setSubField(sem.id, 'internalMarks', e.target.value)}
                        className="px-2.5 py-1.5 rounded bg-white border border-[#E2E8F0] text-xs font-mono"
                      />
                      <input
                        type="number"
                        placeholder="External"
                        value={sf.externalMarks}
                        onChange={(e) => setSubField(sem.id, 'externalMarks', e.target.value)}
                        className="px-2.5 py-1.5 rounded bg-white border border-[#E2E8F0] text-xs font-mono"
                      />
                      <input
                        type="number"
                        placeholder="Max (100)"
                        value={sf.maxMarks}
                        onChange={(e) => setSubField(sem.id, 'maxMarks', e.target.value)}
                        className="px-2.5 py-1.5 rounded bg-white border border-[#E2E8F0] text-xs font-mono"
                      />
                      <input
                        type="text"
                        placeholder="Grade (A+)"
                        value={sf.grade}
                        onChange={(e) => setSubField(sem.id, 'grade', e.target.value)}
                        className="px-2.5 py-1.5 rounded bg-white border border-[#E2E8F0] text-xs font-mono"
                      />
                      <input
                        type="number"
                        step="0.5"
                        placeholder="Credits"
                        value={sf.credits}
                        onChange={(e) => setSubField(sem.id, 'credits', e.target.value)}
                        className="px-2.5 py-1.5 rounded bg-white border border-[#E2E8F0] text-xs font-mono"
                      />
                      <select
                        value={sf.status}
                        onChange={(e) => setSubField(sem.id, 'status', e.target.value)}
                        className="px-2.5 py-1.5 rounded bg-white border border-[#E2E8F0] text-xs"
                      >
                        <option value="Pass">Pass</option>
                        <option value="Distinction">Distinction</option>
                        <option value="Fail">Fail</option>
                        <option value="Absent">Absent</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleAddSubject(sem)}
                        className="col-span-2 sm:col-span-3 px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Calculator size={12} />
                        <span>Add Subject &amp; Recalculate</span>
                      </button>
                    </div>

                    {/* Subjects Table */}
                    {(sem.subjects || []).length > 0 && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs font-mono">
                          <thead>
                            <tr className="border-b border-[#E2E8F0] text-[#64748B] text-[10px] uppercase">
                              <th className="py-1.5 pr-3">Code / Subject</th>
                              <th className="py-1.5 px-2">Int</th>
                              <th className="py-1.5 px-2">Ext</th>
                              <th className="py-1.5 px-2">Total / Max</th>
                              <th className="py-1.5 px-2">Grade</th>
                              <th className="py-1.5 px-2">Status</th>
                              <th className="py-1.5 pl-2 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {sem.subjects.map((sub) => (
                              <tr key={sub.id} className="border-b border-[#F1F5F9]">
                                <td className="py-2 pr-3 font-semibold text-[#0F172A]">
                                  {sub.subjectCode ? `${sub.subjectCode} • ` : ''}
                                  {sub.subjectName}
                                </td>
                                <td className="py-2 px-2">{sub.internalMarks}</td>
                                <td className="py-2 px-2">{sub.externalMarks}</td>
                                <td className="py-2 px-2 font-bold text-indigo-700">
                                  {sub.obtainedMarks} / {sub.maxMarks}
                                </td>
                                <td className="py-2 px-2">{sub.grade || '-'}</td>
                                <td className="py-2 px-2">{sub.status}</td>
                                <td className="py-2 pl-2 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteSubject(sem, sub.id)}
                                    className="text-[#64748B] hover:text-rose-600"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
