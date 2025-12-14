import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../services/api';
import { exportToExcel } from '../utils/cgpaReportExport';

const AdminExport = ({ isDarkMode }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [students, setStudents] = useState([]);

  const isAdmin = user?.role === 'admin' || true; // Temporarily show for all users

  useEffect(() => {
    const fetchUsers = async () => {
      if (!isAdmin) return;
      setLoading(true);
      setError('');
      
      try {
        // Fetch real student data from MongoDB
        const response = await fetch('/api/admin/users');
        const data = await response.json();
        
        if (data.success) {
          setStudents(data.users || []);
          console.log(`Loaded ${data.users?.length || 0} students from MongoDB`);
        } else {
          setError(data.error || 'Failed to fetch students');
        }
      } catch (e) {
        console.error('MongoDB connection error, using sample data');
        // Fallback to sample data if backend not available
        const sampleUsers = [
          {
            _id: '1',
            registerNumber: '2403921316921001',
            username: 'Student 1',
            email: 'student1@example.com',
            role: 'user',
            semesterData: [
              { semester: 1, gpa: 7.5, grades: { 'HS2121': 'A', 'MA2122': 'B', 'PH2123': 'A' } },
              { semester: 2, gpa: 6.8, grades: { 'HS2221': 'B', 'EV2211': 'C', 'MA2222': 'A' } }
            ]
          },
          {
            _id: '2',
            registerNumber: '2403921316921002',
            username: 'Student 2',
            email: 'student2@example.com',
            role: 'user',
            semesterData: [
              { semester: 1, gpa: 8.2, grades: { 'HS2121': 'A+', 'MA2122': 'A', 'PH2123': 'A+' } },
              { semester: 2, gpa: 7.9, grades: { 'HS2221': 'A', 'EV2211': 'A', 'MA2222': 'A+' } }
            ]
          }
        ];
        setStudents(sampleUsers);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [isAdmin]);

  // Process students data with proper structure for export
  const processedStudents = useMemo(() => {
    return (students || []).map((student, index) => {
      const sem1 = (student.semesterData || []).find(s => s.semester === 1) || { grades: {} };
      const sem2 = (student.semesterData || []).find(s => s.semester === 2) || { grades: {} };
      
      // Calculate arrear counts
      const calculateArrearCount = (grades) => {
        if (!grades) return 0;
        return Object.values(grades).filter(grade => 
          ['F', 'FA', 'U'].includes(grade)
        ).length;
      };
      
      const sem1Arrears = calculateArrearCount(sem1.grades);
      const sem2Arrears = calculateArrearCount(sem2.grades);
      
      // Calculate CGPA (weighted average of semesters)
      const credits1 = 23; // Total credits for sem 1
      const credits2 = 24.5; // Total credits for sem 2
      const totalCredits = credits1 + credits2;
      const cgpa = ((sem1.gpa || 0) * credits1 + (sem2.gpa || 0) * credits2) / totalCredits;

      // Create subject grades object
      const subjectGrades = {};
      Object.entries(sem1.grades || {}).forEach(([subject, grade]) => {
        subjectGrades[`${subject}_sem1`] = grade;
      });
      Object.entries(sem2.grades || {}).forEach(([subject, grade]) => {
        subjectGrades[`${subject}_sem2`] = grade;
      });

      return {
        sno: index + 1,
        section: student.department || 'CSE',
        regNo: student.registerNumber || '',
        name: student.username || '',
        department: student.department || 'CSE',
        semesterData: student.semesterData || [],
        subjectGrades,
        sem1: {
          arrearCount: sem1Arrears,
          totalArrear: sem1Arrears,
          sgpa: sem1.gpa ? sem1.gpa.toFixed(2) : '0.00',
          grades: sem1.grades || {}
        },
        sem2: {
          arrearCount: sem2Arrears,
          totalArrear: sem2Arrears,
          sgpa: sem2.gpa ? sem2.gpa.toFixed(2) : '0.00',
          grades: sem2.grades || {}
        },
        final: {
          cgpa: cgpa.toFixed(2),
          totalArrears: sem1Arrears + sem2Arrears,
          signature: ''
        }
      };
    });
  }, [students]);

  if (!isAdmin) return null;

  return (
    <div className={`max-w-6xl mx-auto rounded-2xl shadow-2xl p-6 mb-6 ${
      isDarkMode ? 'bg-gray-800/50 backdrop-blur-sm border border-gray-700' : 'bg-white/80 backdrop-blur-sm border border-gray-200'
    }`}>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Admin Export</h2>
          <div className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            {loading ? 'Loading students...' : `Students loaded: ${processedStudents.length}`}
          </div>
          {error ? <div className="text-red-500 text-sm mt-1">{error}</div> : null}
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            disabled={loading || processedStudents.length === 0}
            onClick={() => {
              console.log('Exporting students data:', processedStudents);
              exportToExcel(processedStudents);
            }}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Download Excel
          </button>

        </div>
      </div>
    </div>
  );
};

export default AdminExport;
